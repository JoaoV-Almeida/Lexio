import json
from datetime import datetime
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.core.security import (
    get_current_user,
    RoleChecker,
    get_password_hash,
    verify_password,
    create_access_token,
    log_activity,
)
from backend.app.models.models import (
    Tenant,
    User,
    Matter,
    Vault,
    Document,
    DocumentChunk,
    Clause,
    Playbook,
    Conversation,
    Message,
    AuditLog,
)
from backend.app.schemas import schemas
from backend.app.services.parser import DocumentParser
from backend.app.services.embedding import EmbeddingService
from backend.app.agents.orchestration import LegalAgentOrchestrator
from backend.app.services import ollama_service
from backend.app.core.config import settings

router = APIRouter()

# ==========================================
# AUTH & MULTI-TENANCY ENDPOINTS
# ==========================================

@router.post("/auth/register", response_model=schemas.UserResponse)
def register_tenant_and_admin(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    """Registers a new tenant and their administrator."""
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_in.email).first()
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="A user with this email address already exists."
        )
        
    # Get or create tenant
    tenant = db.query(Tenant).filter(Tenant.id == user_in.tenant_id).first()
    if not tenant:
        # Create a new tenant if ID does not exist
        tenant = Tenant(id=user_in.tenant_id, name="Corporate Legal Department")
        db.add(tenant)
        db.commit()
        db.refresh(tenant)

    new_user = User(
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        full_name=user_in.full_name,
        role="admin",  # Tenant initiator is always admin
        tenant_id=tenant.id
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    log_activity(db, tenant.id, new_user.id, "REGISTER_USER", f"Admin registered: {new_user.email}")
    return new_user


@router.post("/auth/login", response_model=schemas.Token)
def login(login_in: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_in.email).first()
    if not user or not verify_password(login_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )
    
    access_token = create_access_token(
        data={"sub": user.email, "role": user.role, "tenant_id": user.tenant_id}
    )
    log_activity(db, user.tenant_id, user.id, "USER_LOGIN", f"User logged in: {user.email}")
    return {"access_token": access_token, "token_type": "bearer"}


# ==========================================
# MATTER MANAGEMENT ENDPOINTS
# ==========================================

@router.post("/matters", response_model=schemas.MatterResponse)
def create_matter(
    matter_in: schemas.MatterCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    matter = Matter(
        tenant_id=current_user.tenant_id,
        title=matter_in.title,
        description=matter_in.description,
        status="active"
    )
    db.add(matter)
    db.commit()
    db.refresh(matter)
    log_activity(db, current_user.tenant_id, current_user.id, "CREATE_MATTER", f"Matter created: {matter.title}")
    return matter


@router.get("/matters", response_model=List[schemas.MatterResponse])
def list_matters(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Lists matters belonging strictly to the user's tenant (isolation)."""
    return db.query(Matter).filter(Matter.tenant_id == current_user.tenant_id).all()


# ==========================================
# VAULT MANAGEMENT ENDPOINTS
# ==========================================

@router.post("/vaults", response_model=schemas.VaultResponse)
def create_vault(
    vault_in: schemas.VaultCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify matter belongs to user's tenant
    matter = db.query(Matter).filter(
        Matter.id == vault_in.matter_id, 
        Matter.tenant_id == current_user.tenant_id
    ).first()
    if not matter:
        raise HTTPException(status_code=404, detail="Matter not found or access denied")

    vault = Vault(
        matter_id=vault_in.matter_id,
        name=vault_in.name,
        description=vault_in.description
    )
    db.add(vault)
    db.commit()
    db.refresh(vault)
    
    log_activity(db, current_user.tenant_id, current_user.id, "CREATE_VAULT", f"Vault created: {vault.name}")
    return vault


@router.get("/matters/{matter_id}/vaults", response_model=List[schemas.VaultResponse])
def list_matter_vaults(
    matter_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify matter ownership
    matter = db.query(Matter).filter(
        Matter.id == matter_id, 
        Matter.tenant_id == current_user.tenant_id
    ).first()
    if not matter:
        raise HTTPException(status_code=404, detail="Matter not found or access denied")
        
    return db.query(Vault).filter(Vault.matter_id == matter_id).all()


# ==========================================
# DOCUMENT UPLOAD & PARSING PIPELINE
# ==========================================

@router.post("/documents/upload", response_model=schemas.DocumentResponse)
async def upload_document(
    vault_id: str = Form(...),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Advanced Document Ingestion Route:
    Receives file, parses PDF/DOCX text, extracts legal metadata,
    generates overlapping chunks, computes semantic embeddings,
    and indexes everything with pgvector.
    """
    # Verify Vault owner
    vault = db.query(Vault).join(Matter).filter(
        Vault.id == vault_id,
        Matter.tenant_id == current_user.tenant_id
    ).first()
    if not vault:
        raise HTTPException(status_code=404, detail="Vault not found or access denied")

    file_bytes = await file.read()
    file_type = file.filename.split(".")[-1].lower()
    
    if file_type not in ["pdf", "docx", "txt"]:
        raise HTTPException(status_code=400, detail="Unsupported file format. Use PDF, DOCX or TXT.")

    # 1. Parse text based on format
    try:
        if file_type == "pdf":
            text_content = DocumentParser.parse_pdf(file_bytes)
        elif file_type == "docx":
            text_content = DocumentParser.parse_docx(file_bytes)
        else:
            text_content = file_bytes.decode("utf-8", errors="ignore")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse document: {str(e)}")

    # 2. Extract Legal Metadata (Parties, Governing Law, Effective Date)
    meta_json = DocumentParser.extract_metadata(text_content)

    # 3. Create Document Record
    doc = Document(
        vault_id=vault_id,
        title=file.filename,
        file_type=file_type,
        file_path=f"s3://praetor-legal-vaults/{vault_id}/{file.filename}",
        content=text_content,
        metadata_json=meta_json,
        status="indexing"
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    # 4. Generate Semantic Chunks & pgvector Vectors
    try:
        chunks = DocumentParser.chunk_document(text_content)
        embedder = EmbeddingService()
        
        # Batch insert chunks
        for idx, chunk_text in enumerate(chunks):
            vector = embedder.get_embedding(chunk_text)
            # Store as JSON string — required for SQLite (Text column); pgvector
            # handles native list types but json.dumps works for both.
            chunk_rec = DocumentChunk(
                document_id=doc.id,
                chunk_index=idx,
                content=chunk_text,
                embedding=json.dumps(vector),
                tsv_content=chunk_text
            )
            db.add(chunk_rec)
            
        doc.status = "indexed"
        db.commit()
    except Exception as e:
        doc.status = "failed"
        db.commit()
        raise HTTPException(status_code=500, detail=f"Failed to index document: {str(e)}")

    log_activity(db, current_user.tenant_id, current_user.id, "UPLOAD_DOCUMENT", f"Uploaded contract: {doc.title}")
    return doc


@router.get("/vaults/{vault_id}/documents", response_model=List[schemas.DocumentResponse])
def list_vault_documents(
    vault_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify Vault owner
    vault = db.query(Vault).join(Matter).filter(
        Vault.id == vault_id,
        Matter.tenant_id == current_user.tenant_id
    ).first()
    if not vault:
        raise HTTPException(status_code=404, detail="Vault not found or access denied")
        
    return db.query(Document).filter(Document.vault_id == vault_id).all()


# ==========================================
# CONTEXTUAL CHAT ENDPOINTS (HARVEY STYLE)
# ==========================================

@router.post("/chat/conversations", response_model=schemas.ConversationResponse)
def create_conversation(
    matter_id: str,
    title: str = "New legal discussion",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify Matter owner
    matter = db.query(Matter).filter(
        Matter.id == matter_id,
        Matter.tenant_id == current_user.tenant_id
    ).first()
    if not matter:
        raise HTTPException(status_code=404, detail="Matter not found")

    conv = Conversation(
        user_id=current_user.id,
        matter_id=matter_id,
        title=title
    )
    db.add(conv)
    db.commit()
    db.refresh(conv)
    return conv


@router.get("/matters/{matter_id}/conversations", response_model=List[schemas.ConversationResponse])
def list_conversations(
    matter_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(Conversation).filter(
        Conversation.matter_id == matter_id,
        Conversation.user_id == current_user.id
    ).all()


@router.post("/chat/conversations/{conversation_id}/messages", response_model=schemas.MessageResponse)
def send_message(
    conversation_id: str,
    msg_in: schemas.MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Core RAG Agent Chat Endpoint:
    Receives query, invokes LangGraph multi-agent orchestrator,
    generates anti-hallucination audited response, saves chat logs,
    and returns citations grounding.
    """
    conv = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == current_user.id
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    # Fetch playbook if any exist for the tenant (to trigger in review tasks)
    playbook = db.query(Playbook).filter(Playbook.tenant_id == current_user.tenant_id).first()
    rules = playbook.rules if playbook else []

    # Assemble user message
    user_msg = Message(
        conversation_id=conversation_id,
        role="user",
        content=msg_in.content
    )
    db.add(user_msg)
    db.commit()

    # Invoke LangGraph orchestrator
    orchestrator = LegalAgentOrchestrator(db)
    agent = orchestrator.compile_workflow()
    
    # Initialize Agent State
    state_input = {
        "messages": [{"role": "user", "content": msg_in.content}],
        "matter_id": conv.matter_id,
        "tenant_id": current_user.tenant_id,
        "query": msg_in.content,
        "retrieved_contexts": [],
        "citations": [],
        "playbook_rules": rules,
        "compliance_deviations": [],
        "extracted_clauses": [],
        "response": "",
        "hallucination_score": 1.0,
        "is_grounded": True,
        "draft_clause": ""
    }
    
    # Run Orchestrator Graph
    agent_output = agent.invoke(state_input)

    # Save Assistant Response with grounding citations
    assistant_msg = Message(
        conversation_id=conversation_id,
        role="assistant",
        content=agent_output["response"],
        citations=agent_output["citations"]
    )
    db.add(assistant_msg)
    db.commit()
    db.refresh(assistant_msg)

    # Also automatically save extracted clauses if this was a review request
    if agent_output["compliance_deviations"]:
        # Find latest doc in vault
        latest_doc = db.query(Document).join(Vault).filter(
            Vault.matter_id == conv.matter_id
        ).order_by(Document.created_at.desc()).first()
        
        if latest_doc:
            for dev in agent_output["compliance_deviations"]:
                clause = Clause(
                    document_id=latest_doc.id,
                    clause_type=dev["clause_type"],
                    original_text=dev["original_text"],
                    risk_level=dev["risk_level"],
                    is_compliant=dev["compliance"],
                    deviation_explanation=dev["explanation"],
                    mitigation_suggestion=dev["mitigation"]
                )
                db.add(clause)
            db.commit()

    log_activity(db, current_user.tenant_id, current_user.id, "QUERY_AI", f"Asked: {msg_in.content[:50]}...")
    return assistant_msg


@router.get("/chat/conversations/{conversation_id}/messages", response_model=List[schemas.MessageResponse])
def get_messages(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify convo ownership
    conv = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == current_user.id
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
        
    return db.query(Message).filter(Message.conversation_id == conversation_id).order_by(Message.created_at.asc()).all()


# ==========================================
# PLAYBOOK MANAGEMENT ENDPOINTS
# ==========================================

@router.post("/playbooks", response_model=schemas.PlaybookResponse)
def create_playbook(
    pb_in: schemas.PlaybookBase,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    pb = Playbook(
        tenant_id=current_user.tenant_id,
        name=pb_in.name,
        description=pb_in.description,
        rules=pb_in.rules
    )
    db.add(pb)
    db.commit()
    db.refresh(pb)
    return pb


@router.get("/playbooks", response_model=List[schemas.PlaybookResponse])
def list_playbooks(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(Playbook).filter(Playbook.tenant_id == current_user.tenant_id).all()


# ==========================================
# REVIEW TABLES (AIRTABLE STYLE CLAUSE REVIEW)
# ==========================================

@router.get("/documents/{document_id}/clauses", response_model=List[schemas.ClauseResponse])
def get_extracted_clauses(
    document_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify document ownership
    doc = db.query(Document).join(Vault).join(Matter).filter(
        Document.id == document_id,
        Matter.tenant_id == current_user.tenant_id
    ).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found or access denied")
        
    return db.query(Clause).filter(Clause.document_id == document_id).all()


@router.patch("/clauses/{clause_id}", response_model=schemas.ClauseResponse)
def update_clause(
    clause_id: str,
    clause_update: schemas.ClauseBase,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    clause = db.query(Clause).join(Document).join(Vault).join(Matter).filter(
        Clause.id == clause_id,
        Matter.tenant_id == current_user.tenant_id
    ).first()
    if not clause:
        raise HTTPException(status_code=404, detail="Clause not found or access denied")

    clause.clause_type = clause_update.clause_type
    clause.original_text = clause_update.original_text
    clause.risk_level = clause_update.risk_level
    clause.is_compliant = clause_update.is_compliant
    clause.deviation_explanation = clause_update.deviation_explanation
    clause.mitigation_suggestion = clause_update.mitigation_suggestion
    clause.reviewed_at = datetime.utcnow()
    
    db.commit()
    db.refresh(clause)
    return clause


# ==========================================
# AUDIT LOGS ENDPOINTS (RBAC LOCKED)
# ==========================================

@router.get("/audit-logs", response_model=List[schemas.AuditLogResponse])
def get_tenant_audit_logs(
    current_user: User = Depends(RoleChecker(["admin", "partner"])),
    db: Session = Depends(get_db)
):
    """Strictly audit logs restricted to tenant Admins or Partners only."""
    return db.query(AuditLog).filter(
        AuditLog.tenant_id == current_user.tenant_id
    ).order_by(AuditLog.timestamp.desc()).all()


# ==========================================
# OLLAMA / LOCAL AI ENDPOINTS
# ==========================================

@router.get("/ollama/status")
def get_ollama_status(current_user: User = Depends(get_current_user)):
    """Return Ollama installation status, running state, local models, and catalog."""
    return ollama_service.get_ollama_status()


@router.post("/ollama/start")
def start_ollama(current_user: User = Depends(get_current_user)):
    ok = ollama_service.start_ollama()
    if not ok:
        raise HTTPException(status_code=503, detail="Não foi possível iniciar o Ollama. Verifique se está instalado.")
    return {"ok": True}


@router.post("/ollama/pull/{model_id:path}")
def pull_model(model_id: str, current_user: User = Depends(get_current_user)):
    """Stream download progress for a model pull. Returns NDJSON lines."""
    if not ollama_service.is_ollama_running():
        ollama_service.start_ollama()
    return StreamingResponse(
        ollama_service.pull_model_stream(model_id),
        media_type="application/x-ndjson",
    )


@router.delete("/ollama/models/{model_id:path}")
def delete_model(model_id: str, current_user: User = Depends(get_current_user)):
    ok = ollama_service.delete_model(model_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Modelo não encontrado ou erro ao remover.")
    return {"ok": True}


@router.get("/ollama/config")
def get_ai_config(current_user: User = Depends(get_current_user)):
    return {
        "use_ollama": settings.USE_OLLAMA,
        "ollama_chat_model": settings.OLLAMA_CHAT_MODEL,
        "ollama_embed_model": settings.OLLAMA_EMBED_MODEL,
        "ollama_base_url": settings.OLLAMA_BASE_URL,
    }


@router.patch("/ollama/config")
def update_ai_config(
    body: Dict[str, Any],
    current_user: User = Depends(RoleChecker(["admin"])),
):
    """
    Persist model selection to the .env file at runtime.
    Only admins can change the AI config.
    """
    from pathlib import Path
    env_path = Path(__file__).resolve().parent.parent.parent / ".env"
    lines = env_path.read_text(encoding="utf-8").splitlines()

    updates = {}
    if "ollama_chat_model" in body:
        updates["OLLAMA_CHAT_MODEL"] = body["ollama_chat_model"]
    if "ollama_embed_model" in body:
        updates["OLLAMA_EMBED_MODEL"] = body["ollama_embed_model"]
    if "use_ollama" in body:
        updates["USE_OLLAMA"] = "true" if body["use_ollama"] else "false"

    new_lines = []
    updated_keys = set()
    for line in lines:
        key = line.split("=")[0].strip()
        if key in updates:
            new_lines.append(f"{key}={updates[key]}")
            updated_keys.add(key)
        else:
            new_lines.append(line)

    for key, val in updates.items():
        if key not in updated_keys:
            new_lines.append(f"{key}={val}")

    env_path.write_text("\n".join(new_lines) + "\n", encoding="utf-8")
    return {"ok": True, "updated": updates}
