import uuid
from datetime import datetime
from sqlalchemy import (
    Column,
    String,
    DateTime,
    ForeignKey,
    Text,
    Boolean,
    Integer,
    JSON,
)
from sqlalchemy.orm import relationship
from backend.app.core.database import Base
from backend.app.core.config import settings

try:
    if not settings.USE_SQLITE:
        from pgvector.sqlalchemy import Vector
        VectorColumn = Vector(settings.VECTOR_DIMENSION)
    else:
        VectorColumn = Text
except ImportError:
    VectorColumn = Text

class Tenant(Base):
    __tablename__ = "tenants"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    domain = Column(String, unique=True, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)

    # Relationships
    users = relationship("User", back_populates="tenant", cascade="all, delete-orphan")
    matters = relationship("Matter", back_populates="tenant", cascade="all, delete-orphan")
    playbooks = relationship("Playbook", back_populates="tenant", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="tenant", cascade="all, delete-orphan")


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, default="associate")  # admin, partner, associate, reviewer
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    tenant = relationship("Tenant", back_populates="users")
    audit_logs = relationship("AuditLog", back_populates="user")
    conversations = relationship("Conversation", back_populates="user")


class Matter(Base):
    """Contextual folder representing a specific case, negotiation, or issue."""
    __tablename__ = "matters"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String, default="active")  # active, archived, closed
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    tenant = relationship("Tenant", back_populates="matters")
    vaults = relationship("Vault", back_populates="matter", cascade="all, delete-orphan")
    conversations = relationship("Conversation", back_populates="matter", cascade="all, delete-orphan")


class Vault(Base):
    """Workspace collections of documents under a Matter."""
    __tablename__ = "vaults"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    matter_id = Column(String, ForeignKey("matters.id"), nullable=False)
    name = Column(String, nullable=False)  # e.g., "Contracts", "Pleadings", "Exhibits"
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    matter = relationship("Matter", back_populates="vaults")
    documents = relationship("Document", back_populates="vault", cascade="all, delete-orphan")


class Document(Base):
    __tablename__ = "documents"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    vault_id = Column(String, ForeignKey("vaults.id"), nullable=False)
    title = Column(String, nullable=False)
    file_type = Column(String, nullable=False)  # pdf, docx, txt
    file_path = Column(String, nullable=False)  # S3 bucket URI or local path
    file_hash = Column(String, nullable=True)
    content = Column(Text, nullable=True)  # Full parsed OCR/Text
    status = Column(String, default="processing")  # processing, indexed, failed
    created_at = Column(DateTime, default=datetime.utcnow)
    metadata_json = Column(JSON, default=dict)  # Stores dates, parties, signed status, etc.

    # Relationships
    vault = relationship("Vault", back_populates="documents")
    chunks = relationship("DocumentChunk", back_populates="document", cascade="all, delete-orphan")
    clauses = relationship("Clause", back_populates="document", cascade="all, delete-orphan")


class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id = Column(String, ForeignKey("documents.id"), nullable=False)
    chunk_index = Column(Integer, nullable=False)
    content = Column(Text, nullable=False)
    
    embedding = Column(VectorColumn, nullable=True)
    
    # Text search column for Postgres full-text search index (for hybrid search)
    tsv_content = Column(Text, nullable=True)  # Standard text or tsvector representation

    # Relationships
    document = relationship("Document", back_populates="chunks")


class Clause(Base):
    """Extracted contract clauses for review tables and playbook assessment."""
    __tablename__ = "clauses"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id = Column(String, ForeignKey("documents.id"), nullable=False)
    clause_type = Column(String, nullable=False)  # Indemnification, Limitation of Liability, etc.
    original_text = Column(Text, nullable=False)
    risk_level = Column(String, default="low")  # low, medium, high, critical
    is_compliant = Column(Boolean, default=True)
    deviation_explanation = Column(Text, nullable=True)
    mitigation_suggestion = Column(Text, nullable=True)
    reviewed_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    document = relationship("Document", back_populates="clauses")


class Playbook(Base):
    """Legal standards and guidelines for reviewing contracts."""
    __tablename__ = "playbooks"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    rules = Column(JSON, default=list)  # Rules detailing required phrasing and risk levels
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    tenant = relationship("Tenant", back_populates="playbooks")


class AuditLog(Base):
    """Strict enterprise audit logs."""
    __tablename__ = "audit_logs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    user_id = Column(String, ForeignKey("users.id"), nullable=True)
    action = Column(String, nullable=False)  # e.g., "UPLOAD_DOCUMENT", "QUERY_AI"
    description = Column(Text, nullable=True)
    ip_address = Column(String, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    # Relationships
    tenant = relationship("Tenant", back_populates="audit_logs")
    user = relationship("User", back_populates="audit_logs")


class Conversation(Base):
    """Context-aware conversations under a specific Matter."""
    __tablename__ = "conversations"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    matter_id = Column(String, ForeignKey("matters.id"), nullable=False)
    title = Column(String, default="New Conversation")
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="conversations")
    matter = relationship("Matter", back_populates="conversations")
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")


class Message(Base):
    __tablename__ = "messages"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    conversation_id = Column(String, ForeignKey("conversations.id"), nullable=False)
    role = Column(String, nullable=False)  # user, assistant, system
    content = Column(Text, nullable=False)
    citations = Column(JSON, default=list)  # Grounding citations: list of documents, chunks, and similarity scores
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    conversation = relationship("Conversation", back_populates="messages")
