"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface VaultCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (name: string, description?: string) => Promise<any>;
}

export function VaultCreateDialog({ open, onOpenChange, onCreate }: VaultCreateDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onCreate(name, description || undefined);
      setName("");
      setDescription("");
      onOpenChange(false);
    } catch (err: any) {
      setError(err.detail || "Erro ao criar vault");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>Novo Vault</DialogTitle>
          <DialogDescription>Crie uma colecao de documentos dentro desta materia.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="vault-name">Nome do Vault</Label>
            <Input
              id="vault-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Contratos de Execucao"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="vault-desc">Descricao (opcional)</Label>
            <Input
              id="vault-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Breve descricao do vault..."
            />
          </div>
          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={loading}>
              {loading ? <Loader2 size={14} className="animate-spin" /> : "Criar Vault"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
