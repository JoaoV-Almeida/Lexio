"""
Ollama process and model management service.
Handles: checking installation, starting the daemon, pulling/listing/deleting models.
"""
import subprocess
import sys
import os
import platform
import httpx
from typing import List, Dict, Any, Optional

OLLAMA_BASE_URL = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434")

RECOMMENDED_MODELS = [
    {
        "id": "llama3.1:8b",
        "name": "Llama 3.1 — 8B",
        "description": "Melhor custo-benefício. Bom raciocínio jurídico, roda em CPU ou GPU pequena.",
        "size_gb": 4.7,
        "vram_gb": 6,
        "speed": "Rápido",
        "quality": "Bom",
        "recommended": True,
    },
    {
        "id": "llama3.1:70b",
        "name": "Llama 3.1 — 70B",
        "description": "Máxima qualidade. Análise jurídica de nível GPT-4. Requer GPU potente.",
        "size_gb": 40,
        "vram_gb": 48,
        "speed": "Lento",
        "quality": "Excelente",
        "recommended": False,
    },
    {
        "id": "mistral:7b",
        "name": "Mistral — 7B",
        "description": "Muito rápido, excelente para JSON estruturado e extração de cláusulas.",
        "size_gb": 4.1,
        "vram_gb": 5,
        "speed": "Muito rápido",
        "quality": "Bom",
        "recommended": False,
    },
    {
        "id": "qwen2.5:14b",
        "name": "Qwen 2.5 — 14B",
        "description": "Ótimo equilíbrio entre velocidade e qualidade. Bom para documentos longos.",
        "size_gb": 9,
        "vram_gb": 10,
        "speed": "Médio",
        "quality": "Muito bom",
        "recommended": False,
    },
    {
        "id": "nomic-embed-text",
        "name": "Nomic Embed Text",
        "description": "Modelo de embeddings local. Substitui o text-embedding-3-small da OpenAI.",
        "size_gb": 0.27,
        "vram_gb": 1,
        "speed": "Muito rápido",
        "quality": "Bom",
        "recommended": True,
        "is_embedding": True,
    },
]


def _ollama_exe() -> Optional[str]:
    """Return the full path to the ollama executable, or None if not found."""
    import shutil
    if shutil.which("ollama"):
        return "ollama"
    if platform.system() == "Windows":
        candidates = []
        # USERPROFILE is always the real user's home even under UAC elevation
        user_profile  = os.environ.get("USERPROFILE", "")
        local_appdata = os.environ.get("LOCALAPPDATA", "")
        if user_profile:
            candidates.append(os.path.join(user_profile, "AppData", "Local", "Programs", "Ollama", "ollama.exe"))
        if local_appdata:
            candidates.append(os.path.join(local_appdata, "Programs", "Ollama", "ollama.exe"))
        # Machine-wide install locations
        for pf in (os.environ.get("ProgramFiles", ""), os.environ.get("ProgramFiles(x86)", ""), r"C:\Program Files"):
            if pf:
                candidates.append(os.path.join(pf, "Ollama", "ollama.exe"))
        for candidate in candidates:
            if os.path.exists(candidate):
                return candidate
    return None


def is_ollama_installed() -> bool:
    # If Ollama is already responding on its port it is clearly installed
    if is_ollama_running():
        return True
    exe = _ollama_exe()
    if exe is None:
        return False
    try:
        result = subprocess.run(
            [exe, "--version"],
            capture_output=True, text=True, timeout=5
        )
        return result.returncode == 0
    except (FileNotFoundError, subprocess.TimeoutExpired, OSError):
        return False


def is_ollama_running() -> bool:
    try:
        r = httpx.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=3)
        return r.status_code == 200
    except Exception:
        return False


def start_ollama() -> bool:
    """Start the Ollama daemon if it isn't running."""
    if is_ollama_running():
        return True
    exe = _ollama_exe()
    if exe is None:
        return False
    try:
        if platform.system() == "Windows":
            subprocess.Popen(
                [exe, "serve"],
                creationflags=subprocess.CREATE_NO_WINDOW,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
        else:
            subprocess.Popen(
                [exe, "serve"],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
        # Give it 3 seconds to come up
        import time
        for _ in range(6):
            time.sleep(0.5)
            if is_ollama_running():
                return True
        return False
    except Exception:
        return False


def list_local_models() -> List[Dict[str, Any]]:
    """Return models currently installed locally."""
    try:
        r = httpx.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=5)
        if r.status_code == 200:
            models = r.json().get("models", [])
            return [
                {
                    "id": m["name"],
                    "size_bytes": m.get("size", 0),
                    "modified_at": m.get("modified_at", ""),
                }
                for m in models
            ]
    except Exception:
        pass
    return []


def pull_model_stream(model_id: str):
    """Generator: yields JSON lines from Ollama pull progress stream."""
    try:
        with httpx.stream(
            "POST",
            f"{OLLAMA_BASE_URL}/api/pull",
            json={"name": model_id, "stream": True},
            timeout=None,
        ) as response:
            for line in response.iter_lines():
                if line:
                    yield line + "\n"
    except Exception as e:
        yield f'{{"error": "{str(e)}"}}\n'


def delete_model(model_id: str) -> bool:
    try:
        r = httpx.delete(
            f"{OLLAMA_BASE_URL}/api/delete",
            json={"name": model_id},
            timeout=10,
        )
        return r.status_code == 200
    except Exception:
        return False


def get_ollama_status() -> Dict[str, Any]:
    installed = is_ollama_installed()
    running = is_ollama_running() if installed else False
    local_models = list_local_models() if running else []
    local_ids = {m["id"].split(":")[0] for m in local_models}

    catalog = []
    for m in RECOMMENDED_MODELS:
        base = m["id"].split(":")[0]
        catalog.append({**m, "installed": base in local_ids or m["id"] in {lm["id"] for lm in local_models}})

    return {
        "installed": installed,
        "running": running,
        "local_models": local_models,
        "catalog": catalog,
    }
