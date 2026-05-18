"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  MessageSquare,
  Database,
  BookOpen,
  Workflow,
  ArrowRight,
  Clock,
  TrendingUp,
  FileText,
  Scale,
  Shield,
  Zap,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMatters } from "@/hooks/use-matters";
import { MatterCreateDialog } from "@/components/matters/matter-create-dialog";
import { ROUTES } from "@/lib/constants";
import { PROMPT_TEMPLATES } from "@/lib/prompt-library";
import { cn } from "@/lib/utils";

const SUGGESTED_WORKFLOWS = [
  {
    id: "contract-review",
    icon: FileText,
    title: "Revisão de Contrato",
    desc: "Analise um contrato contra seu playbook institucional e extraia cláusulas de risco.",
    color: "text-indigo-600",
    bg: "bg-indigo-50",
  },
  {
    id: "legal-research",
    icon: Scale,
    title: "Pesquisa Jurídica",
    desc: "Pesquise jurisprudência do STJ/STF e identifique precedentes aplicáveis ao seu caso.",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    id: "due-diligence",
    icon: Shield,
    title: "Due Diligence Societária",
    desc: "Analise em lote todos os contratos de um vault e gere relatório de achados.",
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
  {
    id: "lgpd-review",
    icon: Zap,
    title: "Conformidade LGPD",
    desc: "Verifique documentos quanto à conformidade com a LGPD e recomendações da ANPD.",
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
];

const QUICK_ACTIONS = [
  { label: "Novo assistente",   icon: MessageSquare, href: (id: string) => ROUTES.MATTER_CHAT(id),      color: "bg-indigo-600 hover:bg-indigo-700 text-white" },
  { label: "Novo vault",        icon: Database,      href: (id: string) => ROUTES.MATTER_VAULTS(id),    color: "bg-white hover:bg-lx-bg-subtle text-lx-fg border border-lx-border" },
  { label: "Knowledge",         icon: BookOpen,      href: () => ROUTES.KNOWLEDGE,                      color: "bg-white hover:bg-lx-bg-subtle text-lx-fg border border-lx-border" },
  { label: "Workflows",         icon: Workflow,      href: (id: string) => ROUTES.MATTER_AGENTES(id),   color: "bg-white hover:bg-lx-bg-subtle text-lx-fg border border-lx-border" },
];

export default function DashboardPage() {
  const router = useRouter();
  const { matters, isLoading, createMatter } = useMatters();
  const [matterDialogOpen, setMatterDialogOpen] = useState(false);

  const activeMatter = matters[0];

  const handleCreateMatter = async (title: string, description?: string) => {
    const m = await createMatter(title, description);
    router.push(ROUTES.MATTER_CHAT(m.id));
  };

  const handleQuickAction = (hrefFn: (id: string) => string) => {
    if (activeMatter) {
      router.push(hrefFn(activeMatter.id));
    } else {
      setMatterDialogOpen(true);
    }
  };

  const featuredPrompts = PROMPT_TEMPLATES.slice(0, 4);

  return (
    <div className="h-full overflow-y-auto bg-lx-bg">
      <div className="max-w-5xl mx-auto px-8 py-10 space-y-10">

        {/* Header */}
        <div>
          <h1 className="font-display font-bold text-2xl text-lx-fg tracking-tight">
            Bom dia{/* — could show user name */}
          </h1>
          <p className="text-sm text-lx-fg-muted mt-1">
            O que você precisa fazer hoje? Escolha um ponto de partida.
          </p>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-4 gap-3">
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action.label}
              onClick={() => handleQuickAction(action.href)}
              className={cn(
                "flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-semibold transition-all shadow-sm",
                action.color
              )}
            >
              <action.icon size={14} />
              <span>{action.label}</span>
            </button>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Projetos Ativos",      value: isLoading ? "—" : String(matters.filter(m => m.status === "active").length), icon: Scale,       color: "text-indigo-600", bg: "bg-indigo-50" },
            { label: "Contratos Indexados",  value: "—",                                                                          icon: Database,    color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: "Consultas Realizadas", value: "—",                                                                          icon: MessageSquare, color: "text-amber-600", bg: "bg-amber-50" },
          ].map((s) => (
            <div key={s.label} className="bg-white border border-lx-border rounded-2xl p-5 flex items-center gap-4">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", s.bg)}>
                <s.icon size={18} className={s.color} />
              </div>
              <div>
                <p className="font-display font-bold text-2xl text-lx-fg">{s.value}</p>
                <p className="text-[11px] text-lx-fg-muted font-medium">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Suggested Workflows */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-sm text-lx-fg tracking-tight">
              Workflows Sugeridos
            </h2>
            <button
              onClick={() => activeMatter && router.push(ROUTES.MATTER_AGENTES(activeMatter.id))}
              className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1 transition"
            >
              Ver todos <ArrowRight size={11} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {SUGGESTED_WORKFLOWS.map((wf) => (
              <div
                key={wf.id}
                className="workflow-card group"
                onClick={() => activeMatter && router.push(ROUTES.MATTER_CHAT(activeMatter.id))}
              >
                <div className="flex items-start gap-3">
                  <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0", wf.bg)}>
                    <wf.icon size={16} className={wf.color} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-lx-fg mb-1">{wf.title}</p>
                    <p className="text-[11px] text-lx-fg-muted leading-relaxed">{wf.desc}</p>
                  </div>
                </div>
                <div className="mt-3 flex justify-end">
                  <span className="text-[10px] text-indigo-600 font-semibold opacity-0 group-hover:opacity-100 flex items-center gap-1 transition">
                    Iniciar <ArrowRight size={10} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Projects */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-sm text-lx-fg tracking-tight">
              Projetos Recentes
            </h2>
            <button
              onClick={() => setMatterDialogOpen(true)}
              className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1 transition"
            >
              <Plus size={11} /> Novo projeto
            </button>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              {[1,2,3].map(i => (
                <div key={i} className="h-14 bg-white border border-lx-border rounded-xl animate-pulse" />
              ))}
            </div>
          ) : matters.length === 0 ? (
            <div className="bg-white border border-lx-border rounded-2xl p-10 text-center">
              <Scale size={28} className="text-lx-fg-subtle mx-auto mb-3" />
              <p className="text-sm font-semibold text-lx-fg mb-1">Nenhum projeto ainda</p>
              <p className="text-xs text-lx-fg-muted mb-4">Crie seu primeiro projeto para começar a trabalhar com a IA jurídica.</p>
              <Button onClick={() => setMatterDialogOpen(true)} size="sm">
                Criar Projeto
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {matters.slice(0, 5).map((m) => (
                <button
                  key={m.id}
                  onClick={() => router.push(ROUTES.MATTER_CHAT(m.id))}
                  className="w-full bg-white border border-lx-border rounded-xl px-4 py-3 flex items-center gap-4 hover:border-indigo-200 hover:shadow-sm transition-all text-left group"
                >
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                    <Scale size={14} className="text-indigo-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-lx-fg truncate">{m.title}</p>
                    <p className="text-[10px] text-lx-fg-subtle capitalize">{m.status} · {new Date(m.created_at).toLocaleDateString("pt-BR")}</p>
                  </div>
                  <ArrowRight size={13} className="text-lx-fg-subtle opacity-0 group-hover:opacity-100 transition" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Prompt suggestions */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-sm text-lx-fg tracking-tight">
              Templates da Library
            </h2>
            <button
              onClick={() => router.push(ROUTES.LIBRARY)}
              className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1 transition"
            >
              Ver library <ArrowRight size={11} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {featuredPrompts.map((pt) => (
              <div
                key={pt.id}
                className="bg-white border border-lx-border rounded-xl p-4 hover:border-indigo-200 hover:shadow-sm transition-all cursor-pointer group"
                onClick={() => activeMatter && router.push(ROUTES.MATTER_CHAT(activeMatter.id))}
              >
                <p className="text-xs font-bold text-lx-fg mb-1">{pt.title}</p>
                <p className="text-[11px] text-lx-fg-muted leading-relaxed line-clamp-2">{pt.description}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-[9px] bg-lx-bg-subtle text-lx-fg-muted px-2 py-0.5 rounded-full font-medium">
                    {pt.category}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      <MatterCreateDialog
        open={matterDialogOpen}
        onOpenChange={setMatterDialogOpen}
        onCreate={handleCreateMatter}
      />
    </div>
  );
}
