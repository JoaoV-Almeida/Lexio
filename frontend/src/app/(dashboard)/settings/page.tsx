"use client";

import { useState, useEffect, useRef } from "react";
import {
  Cpu,
  CheckCircle,
  Download,
  Trash2,
  Play,
  AlertTriangle,
  Loader2,
  RefreshCw,
  HardDrive,
  Zap,
  Star,
  ChevronRight,
} from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

/* ─── types ─── */
interface CatalogModel {
  id: string;
  name: string;
  description: string;
  size_gb: number;
  vram_gb: number;
  speed: string;
  quality: string;
  recommended: boolean;
  installed: boolean;
  is_embedding?: boolean;
}

interface OllamaStatus {
  installed: boolean;
  running: boolean;
  local_models: { id: string; size_bytes: number }[];
  catalog: CatalogModel[];
}

interface AiConfig {
  use_ollama: boolean;
  ollama_chat_model: string;
  ollama_embed_model: string;
  ollama_base_url: string;
}

/* ─── helpers ─── */
function fmtGb(gb: number) {
  return gb < 1 ? `${Math.round(gb * 1024)} MB` : `${gb} GB`;
}

function StatusBadge({ running, installed }: { running: boolean; installed: boolean }) {
  if (!installed)
    return (
      <span className="flex items-center gap-1.5 text-[11px] font-semibold text-red-600 bg-red-50 border border-red-200 px-2.5 py-1 rounded-full">
        <AlertTriangle size={11} /> Ollama não instalado
      </span>
    );
  if (!running)
    return (
      <span className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
        <AlertTriangle size={11} /> Ollama parado
      </span>
    );
  return (
    <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
      Ollama ativo
    </span>
  );
}

function ProgressBar({ progress }: { progress: number }) {
  return (
    <div className="w-full h-1.5 bg-lx-bg-subtle rounded-full overflow-hidden mt-2">
      <div
        className="h-full bg-lx-indigo rounded-full transition-all duration-200"
        style={{ width: `${Math.min(progress, 100)}%` }}
      />
    </div>
  );
}

/* ─── model card ─── */
function ModelCard({
  model,
  isActive,
  onPull,
  onDelete,
  onActivate,
  pulling,
  pullProgress,
  pullStatus,
}: {
  model: CatalogModel;
  isActive: boolean;
  onPull: (id: string) => void;
  onDelete: (id: string) => void;
  onActivate: (id: string) => void;
  pulling: boolean;
  pullProgress: number;
  pullStatus: string;
}) {
  return (
    <div
      className={cn(
        "bg-white border rounded-2xl p-5 transition-all",
        isActive
          ? "border-lx-indigo shadow-md shadow-indigo-50"
          : "border-lx-border hover:border-indigo-200 hover:shadow-sm"
      )}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="text-xs font-bold text-lx-fg">{model.name}</p>
            {model.recommended && (
              <span className="flex items-center gap-0.5 text-[9px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full">
                <Star size={8} /> Recomendado
              </span>
            )}
            {model.is_embedding && (
              <span className="text-[9px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-1.5 py-0.5 rounded-full">
                Embeddings
              </span>
            )}
            {isActive && (
              <span className="text-[9px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded-full">
                Ativo
              </span>
            )}
          </div>
          <p className="text-[11px] text-lx-fg-muted leading-relaxed">{model.description}</p>
        </div>
      </div>

      {/* specs */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center gap-1 text-[10px] text-lx-fg-subtle">
          <HardDrive size={9} /> {fmtGb(model.size_gb)}
        </div>
        <div className="w-px h-3 bg-lx-border" />
        <div className="flex items-center gap-1 text-[10px] text-lx-fg-subtle">
          <Cpu size={9} /> {model.vram_gb} GB VRAM
        </div>
        <div className="w-px h-3 bg-lx-border" />
        <div className="flex items-center gap-1 text-[10px] text-lx-fg-subtle">
          <Zap size={9} /> {model.speed}
        </div>
      </div>

      {/* pull progress */}
      {pulling && (
        <div className="mb-3">
          <p className="text-[10px] text-lx-fg-muted truncate">{pullStatus || "Iniciando download..."}</p>
          <ProgressBar progress={pullProgress} />
        </div>
      )}

      {/* actions */}
      <div className="flex items-center gap-2">
        {model.installed ? (
          <>
            {!isActive && (
              <button
                onClick={() => onActivate(model.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-lx-indigo text-white hover:bg-indigo-700 transition"
              >
                <Play size={10} /> Usar este modelo
              </button>
            )}
            <button
              onClick={() => onDelete(model.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold border border-lx-border text-lx-fg-muted hover:border-red-200 hover:text-red-600 hover:bg-red-50 transition"
            >
              <Trash2 size={10} /> Remover
            </button>
            {model.installed && !isActive && (
              <span className="ml-auto flex items-center gap-1 text-[10px] text-emerald-600 font-semibold">
                <CheckCircle size={10} /> Instalado
              </span>
            )}
          </>
        ) : (
          <button
            onClick={() => onPull(model.id)}
            disabled={pulling}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold border border-lx-border text-lx-fg hover:bg-lx-bg-subtle transition disabled:opacity-50"
          >
            {pulling ? (
              <Loader2 size={10} className="animate-spin" />
            ) : (
              <Download size={10} />
            )}
            {pulling ? "Baixando..." : "Baixar modelo"}
          </button>
        )}
      </div>
    </div>
  );
}

/* ─── page ─── */
export default function SettingsPage() {
  const [status, setStatus] = useState<OllamaStatus | null>(null);
  const [config, setConfig] = useState<AiConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [saving, setSaving] = useState(false);

  // per-model pull state
  const [pulling, setPulling] = useState<Record<string, boolean>>({});
  const [pullProgress, setPullProgress] = useState<Record<string, number>>({});
  const [pullStatus, setPullStatus] = useState<Record<string, string>>({});

  const readerRef = useRef<ReadableStreamDefaultReader | null>(null);

  async function loadStatus() {
    setLoading(true);
    try {
      const [s, c] = await Promise.all([
        api.ollama.status(),
        api.ollama.getConfig(),
      ]);
      setStatus(s);
      setConfig(c);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadStatus(); }, []);

  async function handleStart() {
    setStarting(true);
    try {
      await api.ollama.start();
      await loadStatus();
    } finally {
      setStarting(false);
    }
  }

  async function handleActivate(modelId: string) {
    if (!config) return;
    setSaving(true);
    const isEmbed = status?.catalog.find((m) => m.id === modelId)?.is_embedding;
    try {
      await api.ollama.updateConfig({
        use_ollama: true,
        ...(isEmbed ? { ollama_embed_model: modelId } : { ollama_chat_model: modelId }),
      });
      await loadStatus();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(modelId: string) {
    await api.ollama.deleteModel(modelId);
    await loadStatus();
  }

  async function handlePull(modelId: string) {
    setPulling((p) => ({ ...p, [modelId]: true }));
    setPullProgress((p) => ({ ...p, [modelId]: 0 }));
    setPullStatus((p) => ({ ...p, [modelId]: "Conectando..." }));

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1"}/ollama/pull/${encodeURIComponent(modelId)}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("lexio_access_token")}`,
          },
        }
      );

      if (!response.body) throw new Error("No stream");
      const reader = response.body.getReader();
      readerRef.current = reader;
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = decoder.decode(value).split("\n").filter(Boolean);
        for (const line of lines) {
          try {
            const data = JSON.parse(line);
            if (data.error) throw new Error(data.error);
            if (data.status) setPullStatus((p) => ({ ...p, [modelId]: data.status }));
            if (data.total && data.completed) {
              const pct = Math.round((data.completed / data.total) * 100);
              setPullProgress((p) => ({ ...p, [modelId]: pct }));
            }
          } catch {}
        }
      }
    } catch (e) {
      console.error("Pull failed:", e);
    } finally {
      setPulling((p) => ({ ...p, [modelId]: false }));
      setPullProgress((p) => ({ ...p, [modelId]: 0 }));
      await loadStatus();
    }
  }

  const chatModels = status?.catalog.filter((m) => !m.is_embedding) ?? [];
  const embedModels = status?.catalog.filter((m) => m.is_embedding) ?? [];

  return (
    <div className="h-full overflow-y-auto bg-lx-bg">
      <div className="max-w-4xl mx-auto px-8 py-10">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-lx-indigo-subtle border border-indigo-200 flex items-center justify-center">
                <Cpu size={16} className="text-lx-indigo" />
              </div>
              <div>
                <h1 className="font-display font-bold text-xl text-lx-fg tracking-tight">
                  Modelos de IA
                </h1>
                <p className="text-xs text-lx-fg-muted">
                  Gerencie os modelos Ollama que rodam localmente no seu computador
                </p>
              </div>
            </div>
            <button
              onClick={loadStatus}
              disabled={loading}
              className="p-2 rounded-lg border border-lx-border text-lx-fg-subtle hover:text-lx-fg hover:bg-lx-bg-subtle transition"
            >
              <RefreshCw size={13} className={cn(loading && "animate-spin")} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-36 bg-white border border-lx-border rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-8">

            {/* Ollama daemon status */}
            <div className="bg-white border border-lx-border rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-lx-fg mb-0.5">Motor Ollama</p>
                  <p className="text-[11px] text-lx-fg-muted">
                    {status?.installed
                      ? "Ollama está instalado no sistema."
                      : "Ollama não encontrado. Baixe em ollama.com"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge
                    installed={status?.installed ?? false}
                    running={status?.running ?? false}
                  />
                  {status?.installed && !status?.running && (
                    <button
                      onClick={handleStart}
                      disabled={starting}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-lx-indigo text-white hover:bg-indigo-700 transition disabled:opacity-50"
                    >
                      {starting ? <Loader2 size={11} className="animate-spin" /> : <Play size={11} />}
                      Iniciar
                    </button>
                  )}
                  {!status?.installed && (
                    <a
                      href="https://ollama.com/download"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-lx-fg text-white hover:bg-lx-fg/90 transition"
                    >
                      <Download size={11} /> Instalar Ollama
                      <ChevronRight size={10} />
                    </a>
                  )}
                </div>
              </div>

              {/* Active config */}
              {config?.use_ollama && (
                <div className="mt-4 pt-4 border-t border-lx-border grid grid-cols-2 gap-3">
                  <div className="bg-lx-bg rounded-xl p-3">
                    <p className="text-[9px] font-bold text-lx-fg-subtle uppercase tracking-wider mb-1">Modelo de chat ativo</p>
                    <p className="text-xs font-semibold text-lx-fg">{config.ollama_chat_model}</p>
                  </div>
                  <div className="bg-lx-bg rounded-xl p-3">
                    <p className="text-[9px] font-bold text-lx-fg-subtle uppercase tracking-wider mb-1">Modelo de embeddings ativo</p>
                    <p className="text-xs font-semibold text-lx-fg">{config.ollama_embed_model}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Chat models */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-lx-indigo shrink-0" />
                <h2 className="font-display font-bold text-xs text-lx-fg tracking-tight">
                  Modelos de Chat
                </h2>
                <span className="text-[10px] text-lx-fg-subtle">para respostas e análise jurídica</span>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {chatModels.map((model) => (
                  <ModelCard
                    key={model.id}
                    model={model}
                    isActive={config?.ollama_chat_model === model.id && !!config?.use_ollama}
                    onPull={handlePull}
                    onDelete={handleDelete}
                    onActivate={handleActivate}
                    pulling={!!pulling[model.id]}
                    pullProgress={pullProgress[model.id] ?? 0}
                    pullStatus={pullStatus[model.id] ?? ""}
                  />
                ))}
              </div>
            </div>

            {/* Embedding models */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
                <h2 className="font-display font-bold text-xs text-lx-fg tracking-tight">
                  Modelos de Embeddings
                </h2>
                <span className="text-[10px] text-lx-fg-subtle">para busca semântica nos documentos</span>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {embedModels.map((model) => (
                  <ModelCard
                    key={model.id}
                    model={model}
                    isActive={config?.ollama_embed_model === model.id && !!config?.use_ollama}
                    onPull={handlePull}
                    onDelete={handleDelete}
                    onActivate={handleActivate}
                    pulling={!!pulling[model.id]}
                    pullProgress={pullProgress[model.id] ?? 0}
                    pullStatus={pullStatus[model.id] ?? ""}
                  />
                ))}
              </div>
            </div>

            {/* Info box */}
            <div className="bg-lx-indigo-subtle border border-indigo-200 rounded-2xl p-5">
              <p className="text-xs font-bold text-indigo-800 mb-1">Como funciona</p>
              <p className="text-[11px] text-indigo-700 leading-relaxed">
                Todos os modelos rodam 100% no seu computador. Nenhum documento é enviado para servidores externos.
                Instale o Ollama, baixe um modelo de chat e um de embeddings, e ative-os para que o Lexio use IA local em todas as análises.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
