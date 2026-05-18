"use client";

import { useState, useCallback } from "react";
import { useRouter, usePathname, useParams } from "next/navigation";
import {
  MessageSquare,
  Database,
  BookOpen,
  Workflow,
  History,
  Library,
  LayoutDashboard,
  ChevronDown,
  ChevronRight,
  Plus,
  LogOut,
  Users,
  Search,
  Scale,
  Settings,
  Cpu,
} from "lucide-react";
import { Logo } from "./logo";
import { Skeleton } from "@/components/ui/skeleton";
import { MatterCreateDialog } from "@/components/matters/matter-create-dialog";
import { useAuth } from "@/contexts/auth-context";
import { useMatters } from "@/hooks/use-matters";
import { useConversations } from "@/hooks/use-conversations";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

// Top-level nav items (Harvey-style)
const NAV_ITEMS = [
  { id: "dashboard", label: "Home",       icon: LayoutDashboard, href: ROUTES.DASHBOARD },
  { id: "history",   label: "Histórico",  icon: History,         href: ROUTES.HISTORY },
] as const;

const TOOL_ITEMS = [
  { id: "knowledge", label: "Knowledge",  icon: BookOpen,  href: ROUTES.KNOWLEDGE },
  { id: "library",   label: "Library",    icon: Library,   href: ROUTES.LIBRARY },
  { id: "settings",  label: "Modelos IA", icon: Cpu,       href: ROUTES.SETTINGS },
] as const;

interface MatterItemProps {
  matter: { id: string; title: string; status: string };
  isActive: boolean;
  onNavigate: (path: string) => void;
  currentPath: string;
}

function MatterItem({ matter, isActive, onNavigate, currentPath }: MatterItemProps) {
  const [expanded, setExpanded] = useState(isActive);
  const { conversations } = useConversations(isActive ? matter.id : null);

  const subItems = [
    { id: "chat",      label: "Assistente",  icon: MessageSquare, path: ROUTES.MATTER_CHAT(matter.id) },
    { id: "vaults",    label: "Vault",       icon: Database,      path: ROUTES.MATTER_VAULTS(matter.id) },
    { id: "clausulas", label: "Cláusulas",   icon: Scale,         path: ROUTES.MATTER_CLAUSULAS(matter.id) },
    { id: "agentes",   label: "Agentes",     icon: Workflow,      path: ROUTES.MATTER_AGENTES(matter.id) },
  ];

  const handleClick = () => {
    if (!isActive) {
      onNavigate(ROUTES.MATTER_CHAT(matter.id));
    }
    setExpanded((v) => !v);
  };

  return (
    <div>
      <button
        onClick={handleClick}
        className={cn(
          "sidebar-item w-full group",
          isActive && "active"
        )}
      >
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full shrink-0",
            isActive ? "bg-[#4F46E5]" : "bg-white/15"
          )}
        />
        <span className="flex-1 truncate text-left text-[12.5px]">{matter.title}</span>
        {isActive ? (
          <ChevronDown size={11} className="shrink-0 opacity-50" />
        ) : (
          <ChevronRight size={11} className="shrink-0 opacity-30" />
        )}
      </button>

      {isActive && expanded && (
        <div className="ml-4 mt-0.5 space-y-0.5 border-l border-white/5 pl-3">
          {subItems.map((sub) => {
            const active = currentPath?.includes(sub.id);
            return (
              <button
                key={sub.id}
                onClick={() => onNavigate(sub.path)}
                className={cn(
                  "sidebar-item w-full text-[12px]",
                  active && "active"
                )}
              >
                <sub.icon size={12} className="sidebar-icon shrink-0" />
                <span>{sub.label}</span>
              </button>
            );
          })}

          {/* Recent conversations */}
          {conversations.length > 0 && (
            <div className="pt-2 pb-1">
              <span className="px-2 text-[9px] font-bold text-white/20 uppercase tracking-[0.1em]">
                Conversas recentes
              </span>
              <div className="mt-1 space-y-0.5">
                {conversations.slice(0, 3).map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => onNavigate(ROUTES.MATTER_CHAT(matter.id))}
                    className="sidebar-item w-full text-[11px]"
                  >
                    <MessageSquare size={10} className="sidebar-icon shrink-0 opacity-60" />
                    <span className="truncate">{conv.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const { user, logout }  = useAuth();
  const router            = useRouter();
  const pathname          = usePathname();
  const params            = useParams();
  const activeMatterId    = params?.matterId as string | undefined;

  const { matters, isLoading: mattersLoading, createMatter } = useMatters();
  const [matterDialogOpen, setMatterDialogOpen] = useState(false);
  const [searchFocused,    setSearchFocused]    = useState(false);

  const navigate = useCallback((path: string) => router.push(path), [router]);

  const handleCreateMatter = async (title: string, description?: string) => {
    const m = await createMatter(title, description);
    router.push(ROUTES.MATTER_CHAT(m.id));
  };

  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + "/");

  const roleLabel: Record<string, string> = {
    admin:     "Administrador",
    partner:   "Sócio",
    associate: "Associado",
    reviewer:  "Revisor",
  };

  return (
    <>
      <aside className="sidebar-dark w-64 flex flex-col h-full z-20 shrink-0">

        {/* Logo */}
        <div className="px-4 py-4 border-b border-white/5">
          <Logo dark size="sm" />
        </div>

        {/* Search (Harvey's ⌘K) */}
        <div className="px-3 py-2.5 border-b border-white/5">
          <button
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white/5 border border-white/8 hover:bg-white/8 transition text-white/35 text-xs group"
          >
            <Search size={12} className="shrink-0" />
            <span className="flex-1 text-left">Pesquisar...</span>
            <span className="text-[9px] bg-white/10 border border-white/15 rounded px-1.5 py-0.5 font-mono">
              ⌘K
            </span>
          </button>
        </div>

        {/* Main navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5">

          {/* Workspace section */}
          <div className="space-y-0.5">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.href)}
                className={cn("sidebar-item", isActive(item.href) && "active")}
              >
                <item.icon size={14} className="sidebar-icon shrink-0" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {/* Projetos (Matters) */}
          <div>
            <div className="flex items-center justify-between px-2 mb-1.5">
              <span className="text-[9px] font-bold text-white/25 uppercase tracking-[0.12em]">
                Projetos
              </span>
              <button
                onClick={() => setMatterDialogOpen(true)}
                className="w-5 h-5 rounded flex items-center justify-center text-white/25 hover:text-white/60 hover:bg-white/8 transition"
              >
                <Plus size={11} />
              </button>
            </div>

            {mattersLoading ? (
              <div className="space-y-1">
                <Skeleton className="h-8 bg-white/5 rounded-lg" />
                <Skeleton className="h-8 bg-white/5 rounded-lg" />
                <Skeleton className="h-8 bg-white/5 rounded-lg" />
              </div>
            ) : matters.length === 0 ? (
              <div className="text-center py-5">
                <p className="text-[11px] text-white/22 mb-2">Nenhum projeto criado</p>
                <button
                  onClick={() => setMatterDialogOpen(true)}
                  className="text-[11px] text-[#4F46E5] hover:text-indigo-300 font-semibold transition"
                >
                  + Novo projeto
                </button>
              </div>
            ) : (
              <div className="space-y-0.5">
                {matters.map((matter) => (
                  <MatterItem
                    key={matter.id}
                    matter={matter}
                    isActive={activeMatterId === matter.id}
                    onNavigate={navigate}
                    currentPath={pathname || ""}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Ferramentas */}
          <div>
            <div className="px-2 mb-1.5">
              <span className="text-[9px] font-bold text-white/25 uppercase tracking-[0.12em]">
                Ferramentas
              </span>
            </div>
            <div className="space-y-0.5">
              {TOOL_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate(item.href)}
                  className={cn("sidebar-item", isActive(item.href) && "active")}
                >
                  <item.icon size={14} className="sidebar-icon shrink-0" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="border-t border-white/5 p-3">
          <div className="flex items-center gap-2.5 px-2 py-2 rounded-xl group hover:bg-white/4 transition cursor-default">
            <div className="w-7 h-7 rounded-lg bg-[#4F46E5]/20 border border-[#4F46E5]/30 flex items-center justify-center shrink-0">
              <Users size={12} className="text-indigo-300" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold text-white/70 truncate capitalize">
                {roleLabel[user?.role || ""] || user?.role || "Usuário"}
              </p>
              <p className="text-[10px] text-white/28 truncate">{user?.email}</p>
            </div>
            <button
              onClick={logout}
              title="Sair"
              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-white/25 hover:text-red-400 hover:bg-red-500/10 transition"
            >
              <LogOut size={12} />
            </button>
          </div>
        </div>
      </aside>

      <MatterCreateDialog
        open={matterDialogOpen}
        onOpenChange={setMatterDialogOpen}
        onCreate={handleCreateMatter}
      />
    </>
  );
}
