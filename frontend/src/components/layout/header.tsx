"use client";

import { useState } from "react";
import { useRouter, usePathname, useParams } from "next/navigation";
import { MessageSquare, Table, Zap, Upload, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocumentUploadDialog } from "@/components/vaults/document-upload-dialog";
import { useVaults } from "@/hooks/use-vaults";
import { useDocuments } from "@/hooks/use-documents";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "chat",      label: "Assistente IA",   icon: MessageSquare },
  { id: "clausulas", label: "Cláusulas",        icon: Table },
  { id: "agentes",   label: "Agentes",          icon: Zap },
  { id: "vaults",    label: "Vaults",           icon: Layers },
] as const;

export function Header() {
  const router   = useRouter();
  const pathname = usePathname();
  const params   = useParams();
  const matterId = params?.matterId as string | undefined;

  const { vaults, createVault } = useVaults(matterId || null);
  const [activeVaultId, setActiveVaultId] = useState<string | null>(null);
  const firstVaultId = activeVaultId || (vaults.length > 0 ? vaults[0].id : null);
  const { uploadDocument }    = useDocuments(firstVaultId);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [creatingVault, setCreatingVault] = useState(false);

  const activeTab =
    pathname?.includes("/chat")      ? "chat"
    : pathname?.includes("/clausulas") ? "clausulas"
    : pathname?.includes("/agentes")   ? "agentes"
    : pathname?.includes("/vaults")    ? "vaults"
    : "chat";

  const handleTabClick = (tab: string) => {
    if (!matterId) return;
    const routeMap: Record<string, string> = {
      chat:      ROUTES.MATTER_CHAT(matterId),
      clausulas: ROUTES.MATTER_CLAUSULAS(matterId),
      agentes:   ROUTES.MATTER_AGENTES(matterId),
      vaults:    ROUTES.MATTER_VAULTS(matterId),
    };
    router.push(routeMap[tab]);
  };

  return (
    <>
      <header className="h-14 border-b border-[#E8E5DF] px-6 flex items-center justify-between bg-white shrink-0">
        <nav className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={cn(
                "h-14 px-4 flex items-center gap-2 text-[11px] font-bold tracking-wide uppercase border-b-2 transition-all",
                activeTab === tab.id
                  ? "border-indigo-600 text-indigo-700"
                  : "border-transparent text-[#ABA9C0] hover:text-[#2D2B45] hover:border-[#E8E5DF]"
              )}
            >
              <tab.icon size={13} />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            onClick={async () => {
              if (!matterId) return;
              if (firstVaultId) {
                setUploadOpen(true);
              } else {
                setCreatingVault(true);
                try {
                  const vault = await createVault("Principal");
                  setActiveVaultId(vault.id);
                  setUploadOpen(true);
                } finally {
                  setCreatingVault(false);
                }
              }
            }}
            size="sm"
            className="gap-2"
            disabled={!matterId || creatingVault}
          >
            <Upload size={13} />
            <span>{creatingVault ? "Criando vault..." : "Carregar Contrato"}</span>
          </Button>
        </div>
      </header>

      <DocumentUploadDialog
        open={uploadOpen && !!firstVaultId}
        onOpenChange={setUploadOpen}
        onUpload={uploadDocument}
      />
    </>
  );
}
