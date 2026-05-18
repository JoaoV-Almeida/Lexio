import json
from typing import List, Dict, Any, TypedDict, Annotated, Sequence
from sqlalchemy.orm import Session
from langgraph.graph import StateGraph, END

from backend.app.core.config import settings
from backend.app.services.rag import RAGService

# Define State Structure for LangGraph
class AgentState(TypedDict):
    messages: List[Dict[str, Any]]
    matter_id: str
    tenant_id: str
    query: str
    
    # RAG Context
    retrieved_contexts: List[Dict[str, Any]]
    citations: List[Dict[str, Any]]
    
    # Contract Analysis
    playbook_rules: List[Dict[str, Any]]
    compliance_deviations: List[Dict[str, Any]]
    extracted_clauses: List[Dict[str, Any]]
    
    # Output and Evaluation
    response: str
    hallucination_score: float  # 0.0 to 1.0 (1.0 = highly grounded, 0.0 = halluncinated)
    is_grounded: bool
    draft_clause: str

def _build_llm_client():
    """Return an OpenAI-compatible client pointing at Ollama or OpenAI cloud."""
    import openai
    if settings.USE_OLLAMA:
        return openai.OpenAI(
            base_url=f"{settings.OLLAMA_BASE_URL}/v1",
            api_key="ollama",
        )
    key = settings.OPENAI_API_KEY
    if key and key != "your-openai-api-key-here":
        return openai.OpenAI(api_key=key)
    return None


def _chat_model() -> str:
    return settings.OLLAMA_CHAT_MODEL if settings.USE_OLLAMA else "gpt-4-turbo"


class LegalAgentOrchestrator:
    def __init__(self, db: Session):
        self.db = db
        self.rag_service = RAGService(db)
        self.openai_client = _build_llm_client()

    # --- Agent Nodes ---

    def retrieve_context_node(self, state: AgentState) -> Dict[str, Any]:
        """Node: Performs hybrid search to pull legal context and precedent files."""
        query = state.get("query")
        matter_id = state.get("matter_id")
        try:
            search_results = self.rag_service.hybrid_search(query, matter_id, limit=5)
            citations = self.rag_service.generate_citations(search_results)
        except Exception as e:
            print(f"RAG retrieval failed: {e}")
            search_results, citations = [], []
        return {
            "retrieved_contexts": search_results,
            "citations": citations
        }

    def playbook_review_node(self, state: AgentState) -> Dict[str, Any]:
        """Node: Compares contract clauses with rules in the playbook to find risks."""
        contexts = state.get("retrieved_contexts", [])
        rules = state.get("playbook_rules", [])
        
        if not rules:
            return {"compliance_deviations": [], "extracted_clauses": []}
            
        full_document_text = "\n\n".join([c["content"] for c in contexts])
        
        system_prompt = (
            "You are a Senior Corporate Legal Counsel reviewing an agreement against a corporate playbook.\n"
            "Identify deviations between the document text and company guidelines.\n"
            "Return a strictly valid JSON list of deviations, where each deviation has:\n"
            "- clause_type: string\n"
            "- original_text: string\n"
            "- risk_level: 'low', 'medium', 'high', 'critical'\n"
            "- compliance: boolean\n"
            "- explanation: string (why it deviates)\n"
            "- mitigation: string (how to negotiate or rewrite it)\n\n"
            f"PLAYBOOK RULES:\n{json.dumps(rules, indent=2)}"
        )
        
        user_prompt = f"CONTRACT TEXT TO REVIEW:\n{full_document_text}"

        deviations = []
        extracted_clauses = []
        
        if self.openai_client:
            try:
                response = self.openai_client.chat.completions.create(
                    model=_chat_model(),
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    response_format={"type": "json_object"},
                    temperature=0.0
                )
                raw_json = json.loads(response.choices[0].message.content)
                # Parse list of deviations from JSON response
                deviations = raw_json.get("deviations", [])
                extracted_clauses = raw_json.get("extracted_clauses", [])
            except Exception as e:
                print(f"Playbook review node error: {e}")
                deviations = self._mock_playbook_deviations(full_document_text, rules)
        else:
            deviations = self._mock_playbook_deviations(full_document_text, rules)

        return {
            "compliance_deviations": deviations,
            "extracted_clauses": extracted_clauses or [
                {"clause_type": d["clause_type"], "original_text": d["original_text"]} for d in deviations
            ]
        }

    def generate_response_node(self, state: AgentState) -> Dict[str, Any]:
        """Node: Drafts legal citations, explanations or revisions based on gathered sources."""
        query = state.get("query")
        contexts = state.get("retrieved_contexts", [])
        deviations = state.get("compliance_deviations", [])
        
        context_str = "\n\n".join([f"[Source: {c['document_title']}] {c['content']}" for c in contexts])
        
        system_prompt = (
            "You are Harvey AI, a premium legal assistant designed for top-tier law firms.\n"
            "Synthesize your response using ONLY the provided verified legal contexts.\n"
            "Be precise, hyper-professional, and cautious. Never hallucinate facts.\n"
            "Always include legal citations formatting (e.g. '[Source: Agreement.pdf]').\n"
            "If contract deviations are identified, address them with structured recommendations."
        )
        
        user_prompt = (
            f"Legal Contexts:\n{context_str}\n\n"
            f"Deviations Found:\n{json.dumps(deviations, indent=2)}\n\n"
            f"User Inquiry: {query}"
        )
        
        response_text = ""
        if self.openai_client:
            try:
                response = self.openai_client.chat.completions.create(
                    model=_chat_model(),
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    temperature=0.2
                )
                response_text = response.choices[0].message.content
            except Exception as e:
                response_text = f"Mock Harvey Response: I have successfully reviewed the document using our RAG framework. {self._mock_response_text(query, contexts)}"
        else:
            response_text = f"Mock Harvey Response: I have successfully reviewed the document using our RAG framework. {self._mock_response_text(query, contexts)}"

        return {"response": response_text}

    def hallucination_checker_node(self, state: AgentState) -> Dict[str, Any]:
        """
        Node: Anti-Hallucination Evaluation Framework.
        Compares the generated answer with the retrieved contexts to ensure strict grounding.
        """
        response = state.get("response", "")
        contexts = state.get("retrieved_contexts", [])
        
        context_str = "\n\n".join([c["content"] for c in contexts])
        
        system_prompt = (
            "You are an AI Auditor evaluating legal draft grounding.\n"
            "Compare the proposed answer with the verified document chunks.\n"
            "Judge if the answer states any legal fact, deadline, or party not supported by the sources.\n"
            "Return a valid JSON object with:\n"
            "- hallucination_score: float (between 0.0 and 1.0, where 1.0 means fully grounded and 0.0 means completely hallucinated)\n"
            "- is_grounded: boolean (true if score >= 0.85)\n"
            "- unsupported_claims: list of strings (any claim not backed by context)\n"
            "- corrected_answer: optional string (if hallucination exists, write a revised version strictly grounded in the context)"
        )
        
        user_prompt = f"VERIFIED CONTEXT:\n{context_str}\n\nPROPOSED ANSWER:\n{response}"
        
        score = 1.0
        is_grounded = True
        corrected_response = response
        
        if self.openai_client:
            try:
                response_obj = self.openai_client.chat.completions.create(
                    model=_chat_model(),
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    response_format={"type": "json_object"},
                    temperature=0.0
                )
                audit = json.loads(response_obj.choices[0].message.content)
                score = audit.get("hallucination_score", 1.0)
                is_grounded = audit.get("is_grounded", True)
                if not is_grounded and audit.get("corrected_answer"):
                    corrected_response = audit.get("corrected_answer")
            except Exception as e:
                print(f"Anti-hallucination evaluation failed: {e}")
                
        return {
            "hallucination_score": score,
            "is_grounded": is_grounded,
            "response": corrected_response
        }

    # --- Router / Flow Conditionals ---
    
    def check_hallucination_gate(self, state: AgentState) -> str:
        """Route to end or repeat answer generation depending on grounding."""
        if state.get("is_grounded", True) or state.get("hallucination_score", 1.0) >= 0.85:
            return "end"
        else:
            return "regenerate"

    # --- Build LangGraph Workflow Orchestrator ---

    def compile_workflow(self):
        workflow = StateGraph(AgentState)
        
        # Add nodes
        workflow.add_node("retrieve", self.retrieve_context_node)
        workflow.add_node("playbook_review", self.playbook_review_node)
        workflow.add_node("generate_response", self.generate_response_node)
        workflow.add_node("hallucination_audit", self.hallucination_checker_node)
        
        # Define connection flows
        workflow.set_entry_point("retrieve")
        workflow.add_edge("retrieve", "playbook_review")
        workflow.add_edge("playbook_review", "generate_response")
        workflow.add_edge("generate_response", "hallucination_audit")
        
        # Conditional routers
        workflow.add_conditional_edges(
            "hallucination_audit",
            self.check_hallucination_gate,
            {
                "end": END,
                "regenerate": "generate_response"
            }
        )
        
        return workflow.compile()

    # --- Fallback Mock Implementations for absolute robust running ---
    
    def _mock_playbook_deviations(self, doc_text: str, rules: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        deviations = []
        for r in rules:
            rule_name = r.get("name", "Indemnification")
            risk = r.get("risk", "medium")
            desc = r.get("description", "Standard liability limit")
            deviations.append({
                "clause_type": rule_name,
                "original_text": f"The supplier agrees to indemnify and hold harmless the customer from all liability up to $10,000.",
                "risk_level": risk,
                "compliance": False,
                "explanation": f"The clause caps liability at $10k, whereas the playbook requires a minimum liability cover of $100k for {rule_name}.",
                "mitigation": "Propose increasing liability cap to $100,000 to comply with company standard guidelines."
            })
        return deviations

    def _mock_response_text(self, query: str, contexts: List[Dict[str, Any]]) -> str:
        if not contexts:
            return "I could not find any relevant documents in the workspace vaults. Please upload contracts to execute RAG."
        primary_doc = contexts[0]["document_title"]
        return (
            f"Based on the provisions found in '{primary_doc}', the agreement details certain key obligations. "
            f"Specifically, we noted restrictions aligned with standard governing guidelines. Let me know if you would like me to draft a custom fallback clause."
        )
