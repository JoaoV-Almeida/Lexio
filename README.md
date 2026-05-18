# Praetor — Enterprise Legal AI Platform

Welcome to **Praetor**, an enterprise-grade Legal AI platform inspired by Harvey AI. Praetor is designed for high-stakes corporate legal environments, offering contextual contract reviews, hybrid RAG searches, and automated playbook audits.

## 📂 Project Directory Structure

Here is an overview of the modular codebase built in this workspace:

```text
Praetor/
├── backend/
│   ├── requirements.txt            # System dependencies (FastAPI, pgvector, LangGraph, etc.)
│   ├── .env.example                # Config environment variables blueprint
│   └── app/
│       ├── __init__.py
│       ├── main.py                 # FastAPI application initializer & CORS configuration
│       ├── core/
│       │   ├── config.py           # Settings management (Pydantic settings)
│       │   ├── database.py         # SQLAlchemy engine and pgvector extension checks
│       │   └── security.py         # Password hashers, JWT authenticators, and RBAC helpers
│       ├── models/
│       │   └── models.py           # Multi-tenant SQL models (Tenants, Matters, Clauses, Audit Logs)
│       ├── schemas/
│       │   └── schemas.py          # Request/Response data validation models (Pydantic)
│       ├── services/
│       │   ├── parser.py           # Ingestion: PDF/DOCX sentence-boundary chunker & OCR fallback
│       │   ├── embedding.py        # 1536d vector generation (OpenAI text-embedding-3 / offline fallback)
│       │   └── rag.py              # Hybrid RAG: FTS + Cosine pgvector search merged via RRF
│       └── agents/
│           └── orchestration.py    # LangGraph multi-agent orchestrator & Anti-Hallucination auditor
│
├── frontend/
│   ├── package.json                # Next.js, Framer Motion, and Tailwind dependencies
│   ├── tailwind.config.js          # Harvey AI color palettes and premium styles
│   └── src/
│       └── app/
│           ├── globals.css         # Glassmorphic, Airtable grid, and glow animations styles
│           ├── layout.js           # Next.js app shell with Outfit/Inter Google fonts
│           └── page.js             # Visual Dashboard: Sidebar, chat interface, and interactive agents builder
│
└── word-addin/
    ├── manifest.xml                # Office Word ribbon definition
    ├── taskpane.html               # Premium side-panel mockup integrated into Microsoft Word
    └── taskpane.js                 # Selection scraper and precedent clause injector (Office.js)
```

---

## 🚀 Local Deployment Instructions

For complete technical specifications, please consult the core artifact [architecture_spec.md](file:///C:/Users/win/.gemini/antigravity/brain/76981750-b9e2-4211-b248-4c191eeab3eb/architecture_spec.md).

### 1. Database Provisioning
Ensure you have a running **PostgreSQL** instance with the `pgvector` extension enabled. Create a database named `praetor_db`.

### 2. Startup FastAPI Backend
Navigate to the `backend` folder, configure settings, install dependencies, and run:
```bash
cd backend
copy .env.example .env
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 3. Startup Next.js Frontend
Navigate to the `frontend` folder, install libraries, and run:
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.
