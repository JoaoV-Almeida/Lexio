# Lexio — Requisitos de Hardware por Modelo Ollama

Guia de referência para escolher o modelo certo com base no hardware disponível.  
Todos os modelos rodam **100% localmente** — nenhum dado é enviado para servidores externos.

---

## Nomic Embed Text — `nomic-embed-text` *(Embeddings)*

> Modelo obrigatório para busca semântica nos documentos. Sempre deve estar instalado.

| Componente | Mínimo | Recomendado |
|---|---|---|
| **RAM** | 4 GB | 8 GB |
| **CPU** | Qualquer dual-core moderno | Intel Core i5 / AMD Ryzen 5 (qualquer geração) |
| **GPU** | Não necessária | Qualquer GPU com 1 GB VRAM |
| **Disco** | 300 MB livres | — |

**Funciona em qualquer computador moderno.** Roda inteiramente na CPU sem impacto perceptível.

---

## Llama 3.1 — 8B `llama3.1:8b` ⭐ Recomendado

> Melhor custo-benefício. Bom raciocínio jurídico. Roda bem em CPU ou GPU de entrada.

| Componente | Mínimo (CPU) | Recomendado (GPU) |
|---|---|---|
| **RAM** | 8 GB | 16 GB |
| **CPU** | Intel Core i5-8ª geração / AMD Ryzen 5 2600 | Intel Core i7 / AMD Ryzen 7 |
| **GPU** | Não necessária | NVIDIA GTX 1660 (6 GB VRAM) / AMD RX 6600 (8 GB VRAM) |
| **VRAM** | — | 6 GB mínimo |
| **Disco** | 5 GB livres | — |
| **Velocidade** | ~3–6 tokens/s (CPU) | ~20–40 tokens/s (GPU) |

**Exemplos de CPUs compatíveis:** Intel Core i5-8400, i7-10700, AMD Ryzen 5 3600, Ryzen 7 5700X  
**Exemplos de GPUs compatíveis:** NVIDIA GTX 1660, RTX 3060, RTX 4060 · AMD RX 6600, RX 6700 · Apple M1/M2

> Sem GPU: o modelo roda na RAM, mais lento mas funcional para uso occasional.

---

## Mistral — 7B `mistral:7b`

> Muito rápido. Excelente para extração de cláusulas e geração de JSON estruturado.

| Componente | Mínimo (CPU) | Recomendado (GPU) |
|---|---|---|
| **RAM** | 8 GB | 16 GB |
| **CPU** | Intel Core i5-7ª geração / AMD Ryzen 5 1600 | Intel Core i7 / AMD Ryzen 7 |
| **GPU** | Não necessária | NVIDIA GTX 1060 (6 GB VRAM) / AMD RX 580 (8 GB VRAM) |
| **VRAM** | — | 5 GB mínimo |
| **Disco** | 4.5 GB livres | — |
| **Velocidade** | ~4–7 tokens/s (CPU) | ~25–50 tokens/s (GPU) |

**Exemplos de CPUs compatíveis:** Intel Core i5-7600K, i5-9600K, AMD Ryzen 5 1600, Ryzen 5 3600  
**Exemplos de GPUs compatíveis:** NVIDIA GTX 1060 6GB, GTX 1660, RTX 3050 · AMD RX 580, RX 6600 · Apple M1

> Perfil de hardware muito similar ao Llama 3.1 8B. Se sua máquina roda um, roda o outro.

---

## Qwen 2.5 — 14B `qwen2.5:14b`

> Bom equilíbrio entre qualidade e velocidade. Ideal para documentos longos e contratos complexos.

| Componente | Mínimo (CPU) | Recomendado (GPU) |
|---|---|---|
| **RAM** | 16 GB | 32 GB |
| **CPU** | Intel Core i7-8ª geração / AMD Ryzen 7 2700 | Intel Core i9 / AMD Ryzen 9 |
| **GPU** | Não necessária (lento) | NVIDIA RTX 3060 12GB / AMD RX 6700 XT (12 GB VRAM) |
| **VRAM** | — | 10 GB mínimo |
| **Disco** | 10 GB livres | — |
| **Velocidade** | ~1–3 tokens/s (CPU) | ~15–25 tokens/s (GPU) |

**Exemplos de CPUs compatíveis:** Intel Core i7-8700K, i7-10700K, AMD Ryzen 7 2700X, Ryzen 7 5800X  
**Exemplos de GPUs compatíveis:** NVIDIA RTX 3060 12GB, RTX 3080, RTX 4070 · AMD RX 6700 XT, RX 6800 · Apple M1 Pro/Max

> Rodar na CPU é possível, mas a espera por resposta pode ser de 1–2 minutos por mensagem.

---

## Llama 3.1 — 70B `llama3.1:70b`

> Máxima qualidade. Análise jurídica de nível equivalente ao GPT-4. **Requer hardware potente.**

| Componente | Mínimo (GPU) | Recomendado |
|---|---|---|
| **RAM** | 64 GB | 128 GB |
| **CPU** | Intel Core i9-10ª geração / AMD Ryzen 9 3900X | Intel Xeon / AMD Threadripper |
| **GPU** | NVIDIA RTX 3090 (24 GB VRAM) — **1 placa** | 2× RTX 4090 ou NVIDIA A100 |
| **VRAM** | 48 GB mínimo (multi-GPU ou GPU única) | 80 GB+ (ex: A100 80GB) |
| **Disco** | 42 GB livres | SSD NVMe recomendado |
| **Velocidade** | ~5–15 tokens/s (GPU única) | ~20–40 tokens/s (multi-GPU) |

**Exemplos de GPUs compatíveis:**
- NVIDIA RTX 3090 (24 GB) × 2 = 48 GB ✓
- NVIDIA RTX 4090 (24 GB) × 2 = 48 GB ✓
- NVIDIA A100 (40/80 GB) × 1 ✓
- Apple M2 Ultra (192 GB RAM unificada) ✓

> **Nota:** Este modelo NÃO roda de forma prática em CPU. Sem GPU com 48+ GB de VRAM combinada, não é viável.

---

## Comparativo Rápido

| Modelo | RAM Mín. | VRAM Mín. | CPU Mín. | Roda sem GPU? |
|---|---|---|---|---|
| `nomic-embed-text` | 4 GB | — | Qualquer | ✅ Sim |
| `mistral:7b` | 8 GB | 5 GB | i5 7ª gen / Ryzen 5 1600 | ✅ Sim (lento) |
| `llama3.1:8b` ⭐ | 8 GB | 6 GB | i5 8ª gen / Ryzen 5 2600 | ✅ Sim (lento) |
| `qwen2.5:14b` | 16 GB | 10 GB | i7 8ª gen / Ryzen 7 2700 | ⚠️ Muito lento |
| `llama3.1:70b` | 64 GB | 48 GB | i9 10ª gen / Ryzen 9 3900X | ❌ Não viável |

---

## Configuração Recomendada para a Maioria dos Usuários

```
CPU:  Intel Core i7 (8ª geração ou mais recente)
      AMD Ryzen 7 (3700X ou mais recente)

RAM:  16 GB DDR4

GPU:  NVIDIA RTX 3060 12GB   ← melhor custo-benefício
      NVIDIA RTX 4060        ← opção atual
      AMD RX 6700 XT         ← alternativa AMD

Modelos: nomic-embed-text + llama3.1:8b
```

Esta configuração oferece respostas em **2–5 segundos** com qualidade excelente para análise jurídica.

---

*Velocidades estimadas com base em benchmarks da comunidade Ollama. Resultados reais podem variar.*
