import numpy as np
from typing import List
from backend.app.core.config import settings


class EmbeddingService:
    def __init__(self):
        self._openai_client = None
        self._ollama_base = settings.OLLAMA_BASE_URL

        if settings.USE_OLLAMA:
            # Ollama path — no client object needed, we call REST directly
            pass
        elif settings.OPENAI_API_KEY and settings.OPENAI_API_KEY != "your-openai-api-key-here":
            import openai
            self._openai_client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)

    def get_embedding(self, text: str) -> List[float]:
        if settings.USE_OLLAMA:
            return self._ollama_embed(text)
        if self._openai_client:
            try:
                response = self._openai_client.embeddings.create(
                    input=[text], model=settings.EMBEDDING_MODEL
                )
                return response.data[0].embedding
            except Exception as e:
                print(f"OpenAI embedding failed: {e}")
        return self._generate_mock_vector(text)

    def get_embeddings(self, texts: List[str]) -> List[List[float]]:
        if not texts:
            return []
        if settings.USE_OLLAMA:
            return [self._ollama_embed(t) for t in texts]
        if self._openai_client:
            try:
                response = self._openai_client.embeddings.create(
                    input=texts, model=settings.EMBEDDING_MODEL
                )
                return [item.embedding for item in response.data]
            except Exception as e:
                print(f"OpenAI batch embedding failed: {e}")
        return [self._generate_mock_vector(t) for t in texts]

    def _ollama_embed(self, text: str) -> List[float]:
        try:
            import httpx
            r = httpx.post(
                f"{self._ollama_base}/api/embeddings",
                json={"model": settings.OLLAMA_EMBED_MODEL, "prompt": text},
                timeout=30,
            )
            if r.status_code == 200:
                vec = r.json().get("embedding", [])
                if vec:
                    # Pad or truncate to VECTOR_DIMENSION
                    if len(vec) < settings.VECTOR_DIMENSION:
                        vec = vec + [0.0] * (settings.VECTOR_DIMENSION - len(vec))
                    return vec[: settings.VECTOR_DIMENSION]
        except Exception as e:
            print(f"Ollama embedding failed: {e}")
        return self._generate_mock_vector(text)

    def _generate_mock_vector(self, text: str) -> List[float]:
        import hashlib
        seed = int(hashlib.md5(text.encode("utf-8")).hexdigest(), 16) % (2**32)
        rng = np.random.default_rng(seed)
        vec = rng.normal(size=settings.VECTOR_DIMENSION)
        norm = np.linalg.norm(vec)
        if norm > 0:
            vec = vec / norm
        return vec.tolist()
