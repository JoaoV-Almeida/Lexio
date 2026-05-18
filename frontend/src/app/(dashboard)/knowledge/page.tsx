"use client";

import { useState } from "react";
import {
  BookOpen,
  ExternalLink,
  CheckCircle,
  Circle,
  Search,
} from "lucide-react";
import {
  BRAZILIAN_LEGAL_SOURCES,
  SOURCE_CATEGORIES,
  type LegalSource,
} from "@/lib/legal-sources";
import { cn } from "@/lib/utils";

function ToggleSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="relative inline-flex items-center cursor-pointer shrink-0">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="sr-only peer"
      />
      <div className="w-8 h-5 bg-lx-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-lx-indigo" />
    </label>
  );
}

function SourceCard({
  source,
  onToggle,
}: {
  source: LegalSource;
  onToggle: (id: string) => void;
}) {
  const category = SOURCE_CATEGORIES.find((c) => c.id === source.category);

  return (
    <div
      className={cn(
        "knowledge-source-card",
        source.enabled && "enabled"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div
            className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
              source.enabled
                ? "bg-lx-indigo-subtle border border-indigo-200"
                : "bg-lx-bg-subtle border border-lx-border"
            )}
          >
            {source.enabled ? (
              <CheckCircle size={14} className="text-lx-indigo" />
            ) : (
              <Circle size={14} className="text-lx-fg-subtle" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <p className="text-xs font-bold text-lx-fg truncate">
                {source.shortName}
              </p>
              {source.url && (
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-lx-fg-subtle hover:text-lx-indigo transition shrink-0"
                >
                  <ExternalLink size={10} />
                </a>
              )}
            </div>
            <p className="text-[10px] text-lx-fg-muted leading-relaxed line-clamp-2">
              {source.description}
            </p>
          </div>
        </div>
        <ToggleSwitch
          checked={source.enabled}
          onChange={() => onToggle(source.id)}
        />
      </div>
      <div className="mt-3 pt-2.5 border-t border-lx-border flex items-center justify-between">
        <span
          className="source-badge"
          style={{ color: category?.color, borderColor: category?.color + "40", background: category?.color + "12" }}
        >
          {source.jurisdiction}
        </span>
        <span className="text-[10px] text-lx-fg-subtle font-medium truncate ml-2 max-w-[120px]">
          {source.name}
        </span>
      </div>
    </div>
  );
}

export default function KnowledgePage() {
  const [sources, setSources] = useState<LegalSource[]>(BRAZILIAN_LEGAL_SOURCES);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const toggleSource = (id: string) => {
    setSources((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const filtered = sources.filter((s) => {
    const matchesSearch =
      !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.shortName.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      activeCategory === "all" || s.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const enabledCount = sources.filter((s) => s.enabled).length;

  return (
    <div className="h-full overflow-y-auto bg-lx-bg">
      <div className="max-w-5xl mx-auto px-8 py-10">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-lx-indigo-subtle border border-indigo-200 flex items-center justify-center">
              <BookOpen size={16} className="text-lx-indigo" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-lx-fg tracking-tight">
                Knowledge
              </h1>
              <p className="text-xs text-lx-fg-muted">
                Fontes jurídicas brasileiras disponíveis para o assistente
              </p>
            </div>
          </div>

          {/* Stats bar */}
          <div className="mt-5 grid grid-cols-3 gap-3">
            {[
              { label: "Fontes Ativas",    value: String(enabledCount) },
              { label: "Total de Fontes",  value: String(sources.length) },
              { label: "Jurisdição",       value: "Federal" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white border border-lx-border rounded-xl px-4 py-3 text-center"
              >
                <p className="font-display font-bold text-xl text-lx-fg">{stat.value}</p>
                <p className="text-[10px] text-lx-fg-muted font-medium mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Search + filter row */}
        <div className="flex items-center gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-lx-fg-subtle" />
            <input
              type="text"
              placeholder="Pesquisar fonte..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-lx-border rounded-lg text-lx-fg placeholder:text-lx-fg-subtle focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 transition"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveCategory("all")}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all",
                activeCategory === "all"
                  ? "bg-lx-fg text-white"
                  : "bg-white border border-lx-border text-lx-fg-muted hover:text-lx-fg"
              )}
            >
              Todos
            </button>
            {SOURCE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all",
                  activeCategory === cat.id
                    ? "text-white"
                    : "bg-white border border-lx-border text-lx-fg-muted hover:text-lx-fg"
                )}
                style={
                  activeCategory === cat.id
                    ? { background: cat.color }
                    : undefined
                }
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sources by category */}
        {SOURCE_CATEGORIES.filter(
          (cat) => activeCategory === "all" || cat.id === activeCategory
        ).map((cat) => {
          const catSources = filtered.filter((s) => s.category === cat.id);
          if (catSources.length === 0) return null;
          return (
            <div key={cat.id} className="mb-8">
              <div className="flex items-center gap-2 mb-3">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: cat.color }}
                />
                <h2 className="font-display font-bold text-xs text-lx-fg tracking-tight">
                  {cat.label}
                </h2>
                <span className="text-[10px] text-lx-fg-subtle">
                  {catSources.filter((s) => s.enabled).length}/{catSources.length} ativas
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {catSources.map((source) => (
                  <SourceCard
                    key={source.id}
                    source={source}
                    onToggle={toggleSource}
                  />
                ))}
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="bg-white border border-lx-border rounded-2xl p-12 text-center">
            <BookOpen size={28} className="text-lx-fg-subtle mx-auto mb-3" />
            <p className="text-sm font-semibold text-lx-fg">Nenhuma fonte encontrada</p>
            <p className="text-xs text-lx-fg-muted mt-1">Tente ajustar os filtros de busca.</p>
          </div>
        )}
      </div>
    </div>
  );
}
