"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  History,
  MessageSquare,
  Search,
  Clock,
  Scale,
  ArrowRight,
} from "lucide-react";
import { useMatters } from "@/hooks/use-matters";
import { useConversations } from "@/hooks/use-conversations";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface FlatConversation {
  id: string;
  title: string;
  matterId: string;
  matterTitle: string;
  created_at: string;
}

function ConversationRow({ conv, onClick }: { conv: FlatConversation; onClick: () => void }) {
  const date = new Date(conv.created_at);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  let timeLabel: string;
  if (diffDays === 0) {
    timeLabel = "Hoje";
  } else if (diffDays === 1) {
    timeLabel = "Ontem";
  } else if (diffDays < 7) {
    timeLabel = `${diffDays} dias atrás`;
  } else {
    timeLabel = date.toLocaleDateString("pt-BR");
  }

  return (
    <button
      onClick={onClick}
      className="w-full bg-white border border-lx-border rounded-xl px-4 py-3 flex items-center gap-4 hover:border-indigo-200 hover:shadow-sm transition-all text-left group"
    >
      <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
        <MessageSquare size={13} className="text-indigo-500" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-lx-fg truncate">{conv.title}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <Scale size={9} className="text-lx-fg-subtle" />
          <p className="text-[10px] text-lx-fg-subtle truncate">{conv.matterTitle}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-1 text-[10px] text-lx-fg-subtle">
          <Clock size={9} />
          {timeLabel}
        </div>
        <ArrowRight
          size={12}
          className="text-lx-fg-subtle opacity-0 group-hover:opacity-100 transition"
        />
      </div>
    </button>
  );
}

function MatterHistorySection({
  matterId,
  matterTitle,
  search,
  onNavigate,
}: {
  matterId: string;
  matterTitle: string;
  search: string;
  onNavigate: (matterId: string) => void;
}) {
  const { conversations, isLoading } = useConversations(matterId);

  const filtered = conversations.filter(
    (c) =>
      !search || c.title.toLowerCase().includes(search.toLowerCase())
  );

  if (!isLoading && filtered.length === 0) return null;

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-5 h-5 rounded bg-indigo-50 border border-indigo-100 flex items-center justify-center">
          <Scale size={10} className="text-indigo-500" />
        </div>
        <h3 className="text-xs font-bold text-lx-fg">{matterTitle}</h3>
        <span className="text-[10px] text-lx-fg-subtle">
          {isLoading ? "..." : `${filtered.length} conversa${filtered.length !== 1 ? "s" : ""}`}
        </span>
      </div>
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-14 bg-white border border-lx-border rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((conv) => (
            <ConversationRow
              key={conv.id}
              conv={{
                id: conv.id,
                title: conv.title,
                matterId,
                matterTitle,
                created_at: conv.created_at,
              }}
              onClick={() => onNavigate(matterId)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function HistoryPage() {
  const router = useRouter();
  const { matters, isLoading: mattersLoading } = useMatters();
  const [search, setSearch] = useState("");

  const handleNavigate = (matterId: string) => {
    router.push(ROUTES.MATTER_CHAT(matterId));
  };

  return (
    <div className="h-full overflow-y-auto bg-lx-bg">
      <div className="max-w-4xl mx-auto px-8 py-10">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-lx-indigo-subtle border border-indigo-200 flex items-center justify-center">
              <History size={16} className="text-lx-indigo" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-lx-fg tracking-tight">
                Histórico
              </h1>
              <p className="text-xs text-lx-fg-muted">
                Todas as conversas realizadas com o assistente jurídico
              </p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-lx-fg-subtle" />
          <input
            type="text"
            placeholder="Pesquisar conversa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-xs bg-white border border-lx-border rounded-lg text-lx-fg placeholder:text-lx-fg-subtle focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 transition"
          />
        </div>

        {/* Content */}
        {mattersLoading ? (
          <div className="space-y-6">
            {[1, 2].map((i) => (
              <div key={i}>
                <div className="h-5 w-40 bg-lx-bg-subtle rounded mb-2 animate-pulse" />
                <div className="space-y-2">
                  <div className="h-14 bg-white border border-lx-border rounded-xl animate-pulse" />
                  <div className="h-14 bg-white border border-lx-border rounded-xl animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : matters.length === 0 ? (
          <div className="bg-white border border-lx-border rounded-2xl p-12 text-center">
            <History size={28} className="text-lx-fg-subtle mx-auto mb-3" />
            <p className="text-sm font-semibold text-lx-fg">Nenhuma conversa ainda</p>
            <p className="text-xs text-lx-fg-muted mt-1">
              Crie um projeto e comece a usar o assistente para ver o histórico aqui.
            </p>
          </div>
        ) : (
          <div>
            {matters.map((matter) => (
              <MatterHistorySection
                key={matter.id}
                matterId={matter.id}
                matterTitle={matter.title}
                search={search}
                onNavigate={handleNavigate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
