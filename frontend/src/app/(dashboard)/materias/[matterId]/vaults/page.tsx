"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { HardDrive, FileText, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { VaultCreateDialog } from "@/components/vaults/vault-create-dialog";
import { DocumentUploadDialog } from "@/components/vaults/document-upload-dialog";
import { useVaults } from "@/hooks/use-vaults";
import { useDocuments } from "@/hooks/use-documents";
import { cn } from "@/lib/utils";

function DocumentItem({ doc }: { doc: any }) {
  const statusLabel: Record<string, string> = {
    indexing: "Indexando",
    indexed: "Indexado",
    failed: "Falhou",
  };
  const statusVariant: Record<string, "default" | "low" | "critical"> = {
    indexing: "default",
    indexed: "low",
    failed: "critical",
  };

  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-slate-50 transition">
      <div className="flex items-center gap-2">
        <FileText size={14} className="text-slate-400" />
        <span className="text-xs font-medium text-slate-700">{doc.title}</span>
        <span className="text-[10px] text-slate-400 uppercase">{doc.file_type}</span>
      </div>
      <Badge variant={statusVariant[doc.status] || "outline"} className="text-[9px]">
        {statusLabel[doc.status] || doc.status}
      </Badge>
    </div>
  );
}

export default function VaultsPage() {
  const params = useParams();
  const matterId = params?.matterId as string;

  const { vaults, isLoading: vaultsLoading, createVault } = useVaults(matterId);
  const [selectedVaultId, setSelectedVaultId] = useState<string | null>(null);
  const activeVaultId = selectedVaultId || (vaults.length > 0 ? vaults[0].id : null);
  const { documents, isLoading: docsLoading, uploadDocument } = useDocuments(activeVaultId);

  const [vaultDialogOpen, setVaultDialogOpen] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);

  if (vaultsLoading) {
    return (
      <div className="h-full p-6 space-y-4">
        <Skeleton className="h-6 w-48" />
        <div className="grid grid-cols-3 gap-4">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (vaults.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-[#F9F8F6]">
        <EmptyState
          icon={HardDrive}
          title="Nenhum vault nesta matéria"
          description="Crie um vault para organizar e indexar os documentos jurídicos desta matéria."
          actionLabel="Criar Vault"
          onAction={() => setVaultDialogOpen(true)}
        />
        <VaultCreateDialog
          open={vaultDialogOpen}
          onOpenChange={setVaultDialogOpen}
          onCreate={createVault}
        />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-6 overflow-hidden bg-[#F9F8F6]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-bold text-lg text-[#0D0C1A] tracking-tight">Gerenciamento de Vaults</h2>
          <p className="text-xs text-[#ABA9C0]">Organize e gerencie os repositórios de documentos desta matéria.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setVaultDialogOpen(true)}>
            <Plus size={14} />
            Novo Vault
          </Button>
          {activeVaultId && (
            <Button size="sm" className="gap-1.5" onClick={() => setUploadDialogOpen(true)}>
              <Upload size={14} />
              Carregar Documento
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-6 overflow-hidden">
        {/* Vault list */}
        <div className="col-span-4 space-y-2 overflow-y-auto">
          {vaults.map((v) => (
            <button
              key={v.id}
              onClick={() => setSelectedVaultId(v.id)}
              className={cn(
                "w-full text-left p-4 rounded-xl border transition-all",
                activeVaultId === v.id
                  ? "border-blue-200 bg-blue-50/50 shadow-sm"
                  : "border-slate-200/70 bg-white hover:border-slate-300"
              )}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700 mb-1">
                <HardDrive size={14} className={activeVaultId === v.id ? "text-blue-600" : "text-slate-400"} />
                {v.name}
              </div>
              {v.description && <p className="text-[10px] text-slate-400">{v.description}</p>}
            </button>
          ))}
        </div>

        {/* Documents */}
        <div className="col-span-8 border border-slate-200/80 rounded-xl bg-white overflow-y-auto">
          <div className="p-4 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Documentos no Vault
            </h3>
          </div>
          <div className="p-2">
            {docsLoading ? (
              <div className="space-y-2 p-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : documents.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="Vault vazio"
                description="Carregue documentos PDF, DOCX ou TXT para iniciar a indexacao."
                actionLabel="Carregar Documento"
                onAction={() => setUploadDialogOpen(true)}
                className="py-12"
              />
            ) : (
              documents.map((doc) => <DocumentItem key={doc.id} doc={doc} />)
            )}
          </div>
        </div>
      </div>

      <VaultCreateDialog
        open={vaultDialogOpen}
        onOpenChange={setVaultDialogOpen}
        onCreate={createVault}
      />
      {activeVaultId && (
        <DocumentUploadDialog
          open={uploadDialogOpen}
          onOpenChange={setUploadDialogOpen}
          onUpload={uploadDocument}
        />
      )}
    </div>
  );
}
