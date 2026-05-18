"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Library,
  Search,
  Copy,
  Check,
  ArrowRight,
  Tag,
} from "lucide-react";
import {
  PROMPT_TEMPLATES,
  PROMPT_CATEGORIES,
  type PromptTemplate,
} from "@/lib/prompt-library";
import { useMatters } from "@/hooks/use-matters";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const CATEGORY_COLORS: Record<string, string> = {
  "Análise Contratual": "#4F46E5",
  "Pesquisa Jurídica":  "#059669",
  "Redação":            "#D97706",
  "Due Diligence":      "#DC2626",
  "Compliance":         "#7C3AED",
  "Trabalhista":        "#0891B2",
  "Societário":         "#BE185D",
  "Tributário":         "#B45309",
};

function PromptCard({
  template,
  onCopy,
  onUse,
  copied,
}: {
  template: PromptTemplate;
  onCopy: (id: string, text: string) => void;
  onUse: (template: PromptTemplate) => void;
  copied: string | null;
}) {
  const color = CATEGORY_COLORS[template.category] || "#4F46E5";
  const isCopied = copied === template.id;

  return (
    <div className="bg-white border border-lx-border rounded-xl p-5 hover:border-indigo-200 hover:shadow-sm transition-all flex flex-col gap-3 group">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-lx-fg mb-1 leading-snug">{template.title}</p>
          <p className="text-[11px] text-lx-fg-muted leading-relaxed line-clamp-2">
            {template.description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <span
          className="inline-flex items-center gap-1 text-[9px] font-semibold px-2 py-0.5 rounded-full"
          style={{
            color,
            background: color + "15",
            border: `1px solid ${color}30`,
          }}
        >
          <Tag size={8} />
          {template.category}
        </span>
        {template.tags.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="text-[9px] bg-lx-bg-subtle text-lx-fg-subtle px-2 py-0.5 rounded-full font-medium border border-lx-border"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-2 pt-1 border-t border-lx-border mt-auto">
        <button
          onClick={() => onCopy(template.id, template.prompt)}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all border",
            isCopied
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-lx-bg-subtle border-lx-border text-lx-fg-muted hover:text-lx-fg hover:border-lx-border-strong"
          )}
        >
          {isCopied ? (
            <>
              <Check size={11} />
              Copiado
            </>
          ) : (
            <>
              <Copy size={11} />
              Copiar
            </>
          )}
        </button>
        <button
          onClick={() => onUse(template)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-lx-indigo text-white hover:bg-indigo-700 transition-all"
        >
          Usar no chat <ArrowRight size={10} />
        </button>
      </div>
    </div>
  );
}

export default function LibraryPage() {
  const router = useRouter();
  const { matters } = useMatters();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [copied, setCopied] = useState<string | null>(null);

  const activeMatter = matters[0];

  const filtered = PROMPT_TEMPLATES.filter((pt) => {
    const matchesSearch =
      !search ||
      pt.title.toLowerCase().includes(search.toLowerCase()) ||
      pt.description.toLowerCase().includes(search.toLowerCase()) ||
      pt.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory =
      activeCategory === "all" || pt.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleUse = (template: PromptTemplate) => {
    if (activeMatter) {
      router.push(ROUTES.MATTER_CHAT(activeMatter.id));
    }
  };

  const presentCategories = PROMPT_CATEGORIES.filter((cat) =>
    filtered.some((pt) => pt.category === cat)
  );

  return (
    <div className="h-full overflow-y-auto bg-lx-bg">
      <div className="max-w-5xl mx-auto px-8 py-10">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-lx-indigo-subtle border border-indigo-200 flex items-center justify-center">
              <Library size={16} className="text-lx-indigo" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-lx-fg tracking-tight">
                Library
              </h1>
              <p className="text-xs text-lx-fg-muted">
                Prompts jurídicos prontos para análise, pesquisa e redação
              </p>
            </div>
          </div>
        </div>

        {/* Search + filters */}
        <div className="flex items-center gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-lx-fg-subtle" />
            <input
              type="text"
              placeholder="Pesquisar template..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-lx-border rounded-lg text-lx-fg placeholder:text-lx-fg-subtle focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 transition"
            />
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex items-center gap-1.5 mb-6 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveCategory("all")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all shrink-0",
              activeCategory === "all"
                ? "bg-lx-fg text-white"
                : "bg-white border border-lx-border text-lx-fg-muted hover:text-lx-fg"
            )}
          >
            Todos ({PROMPT_TEMPLATES.length})
          </button>
          {PROMPT_CATEGORIES.map((cat) => {
            const count = PROMPT_TEMPLATES.filter((p) => p.category === cat).length;
            const color = CATEGORY_COLORS[cat] || "#4F46E5";
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all shrink-0",
                  activeCategory === cat
                    ? "text-white"
                    : "bg-white border border-lx-border text-lx-fg-muted hover:text-lx-fg"
                )}
                style={activeCategory === cat ? { background: color } : undefined}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Templates grouped by category */}
        {activeCategory === "all" ? (
          presentCategories.map((cat) => {
            const catTemplates = filtered.filter((pt) => pt.category === cat);
            if (catTemplates.length === 0) return null;
            const color = CATEGORY_COLORS[cat] || "#4F46E5";
            return (
              <div key={cat} className="mb-8">
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: color }}
                  />
                  <h2 className="font-display font-bold text-xs text-lx-fg tracking-tight">
                    {cat}
                  </h2>
                  <span className="text-[10px] text-lx-fg-subtle">
                    {catTemplates.length} template{catTemplates.length !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {catTemplates.map((pt) => (
                    <PromptCard
                      key={pt.id}
                      template={pt}
                      onCopy={handleCopy}
                      onUse={handleUse}
                      copied={copied}
                    />
                  ))}
                </div>
              </div>
            );
          })
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((pt) => (
              <PromptCard
                key={pt.id}
                template={pt}
                onCopy={handleCopy}
                onUse={handleUse}
                copied={copied}
              />
            ))}
          </div>
        )}

        {filtered.length === 0 && (
          <div className="bg-white border border-lx-border rounded-2xl p-12 text-center">
            <Library size={28} className="text-lx-fg-subtle mx-auto mb-3" />
            <p className="text-sm font-semibold text-lx-fg">Nenhum template encontrado</p>
            <p className="text-xs text-lx-fg-muted mt-1">Tente ajustar os filtros.</p>
          </div>
        )}
      </div>
    </div>
  );
}
