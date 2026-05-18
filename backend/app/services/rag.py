import json
import numpy as np
from typing import List, Dict, Any
from sqlalchemy import text
from sqlalchemy.orm import Session
from backend.app.services.embedding import EmbeddingService
from backend.app.core.config import settings


def _cosine_similarity(a: List[float], b: List[float]) -> float:
    va, vb = np.array(a), np.array(b)
    na, nb = np.linalg.norm(va), np.linalg.norm(vb)
    if na == 0 or nb == 0:
        return 0.0
    return float(np.dot(va, vb) / (na * nb))


class RAGService:
    def __init__(self, db: Session):
        self.db = db
        self.embedder = EmbeddingService()

    def hybrid_search(
        self,
        query: str,
        matter_id: str,
        limit: int = 5,
        rrf_k: int = 60,
    ) -> List[Dict[str, Any]]:
        query_vector = self.embedder.get_embedding(query)

        if settings.USE_SQLITE:
            return self._sqlite_search(query, query_vector, matter_id, limit, rrf_k)
        return self._postgres_search(query, query_vector, matter_id, limit, rrf_k)

    # ── SQLite path ────────────────────────────────────────────────────────────

    def _sqlite_search(
        self,
        query: str,
        query_vector: List[float],
        matter_id: str,
        limit: int,
        rrf_k: int,
    ) -> List[Dict[str, Any]]:
        rows = self.db.execute(
            text("""
                SELECT dc.id, dc.content, dc.chunk_index, dc.embedding,
                       d.id as doc_id, d.title as doc_title
                FROM document_chunks dc
                JOIN documents d ON dc.document_id = d.id
                JOIN vaults v    ON d.vault_id = v.id
                WHERE v.matter_id = :matter_id
            """),
            {"matter_id": matter_id},
        ).fetchall()

        if not rows:
            return []

        # Semantic ranking via cosine similarity in Python
        semantic: List[tuple] = []
        for row in rows:
            try:
                emb = json.loads(row.embedding) if row.embedding else None
            except Exception:
                emb = None
            score = _cosine_similarity(query_vector, emb) if emb else 0.0
            semantic.append((row, score))
        semantic.sort(key=lambda x: x[1], reverse=True)

        # Keyword ranking via simple word overlap
        query_words = set(query.lower().split())
        keyword: List[tuple] = []
        for row in rows:
            hits = sum(1 for w in query_words if w in row.content.lower())
            if hits:
                keyword.append((row, hits))
        keyword.sort(key=lambda x: x[1], reverse=True)

        return self._rrf_merge(
            semantic[: limit * 2],
            keyword[: limit * 2],
            limit,
            rrf_k,
            score_key="semantic",
        )

    # ── PostgreSQL / pgvector path ─────────────────────────────────────────────

    def _postgres_search(
        self,
        query: str,
        query_vector: List[float],
        matter_id: str,
        limit: int,
        rrf_k: int,
    ) -> List[Dict[str, Any]]:
        semantic_sql = """
            SELECT dc.id, dc.content, dc.chunk_index,
                   d.id as doc_id, d.title as doc_title,
                   (dc.embedding <=> :vector) as distance
            FROM document_chunks dc
            JOIN documents d ON dc.document_id = d.id
            JOIN vaults v    ON d.vault_id = v.id
            WHERE v.matter_id = :matter_id
            ORDER BY dc.embedding <=> :vector
            LIMIT :limit
        """
        keyword_sql = """
            SELECT dc.id, dc.content, dc.chunk_index,
                   d.id as doc_id, d.title as doc_title,
                   ts_rank_cd(to_tsvector('english', dc.content),
                              plainto_tsquery('english', :query)) as rank
            FROM document_chunks dc
            JOIN documents d ON dc.document_id = d.id
            JOIN vaults v    ON d.vault_id = v.id
            WHERE v.matter_id = :matter_id
              AND to_tsvector('english', dc.content)
                  @@ plainto_tsquery('english', :query)
            ORDER BY rank DESC
            LIMIT :limit
        """

        sem_rows = self.db.execute(
            text(semantic_sql),
            {"vector": str(query_vector), "matter_id": matter_id, "limit": limit * 2},
        ).fetchall()

        kw_rows = self.db.execute(
            text(keyword_sql),
            {"query": query, "matter_id": matter_id, "limit": limit * 2},
        ).fetchall()

        sem = [(r, 1.0 - r.distance) for r in sem_rows]
        kw  = [(r, r.rank)            for r in kw_rows]
        return self._rrf_merge(sem, kw, limit, rrf_k, score_key="semantic")

    # ── RRF fusion ────────────────────────────────────────────────────────────

    def _rrf_merge(
        self,
        semantic: List[tuple],
        keyword: List[tuple],
        limit: int,
        rrf_k: int,
        score_key: str,
    ) -> List[Dict[str, Any]]:
        rrf_scores: Dict[str, float] = {}
        chunk_details: Dict[str, Dict] = {}

        for rank, (row, score) in enumerate(semantic):
            cid = row.id
            chunk_details[cid] = {
                "id": cid,
                "content": row.content,
                "chunk_index": row.chunk_index,
                "document_id": row.doc_id,
                "document_title": row.doc_title,
                "semantic_score": score,
            }
            rrf_scores[cid] = rrf_scores.get(cid, 0.0) + 1.0 / (rrf_k + rank + 1)

        for rank, (row, score) in enumerate(keyword):
            cid = row.id
            if cid not in chunk_details:
                chunk_details[cid] = {
                    "id": cid,
                    "content": row.content,
                    "chunk_index": row.chunk_index,
                    "document_id": row.doc_id,
                    "document_title": row.doc_title,
                    "semantic_score": 0.0,
                }
            rrf_scores[cid] = rrf_scores.get(cid, 0.0) + 1.0 / (rrf_k + rank + 1)

        top = sorted(rrf_scores.items(), key=lambda x: x[1], reverse=True)[:limit]
        results = []
        for cid, rrf_score in top:
            d = chunk_details[cid]
            results.append({
                "chunk_id": d["id"],
                "document_id": d["document_id"],
                "document_title": d["document_title"],
                "chunk_index": d["chunk_index"],
                "content": d["content"],
                "rrf_score": rrf_score,
                "semantic_score": d["semantic_score"],
            })
        return results

    @staticmethod
    def generate_citations(search_results: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        return [
            {
                "document_id": r["document_id"],
                "document_title": r["document_title"],
                "chunk_index": r["chunk_index"],
                "content": r["content"][:250] + "...",
                "score": float(r["rrf_score"]),
            }
            for r in search_results
        ]
