"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface MatterCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (title: string, description?: string) => Promise<any>;
}

export function MatterCreateDialog({ open, onOpenChange, onCreate }: MatterCreateDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onCreate(title, description || undefined);
      setTitle("");
      setDescription("");
      onOpenChange(false);
    } catch (err: any) {
      setError(err.detail || "Erro ao criar materia");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>Nova Materia</DialogTitle>
          <DialogDescription>Crie uma nova materia juridica para organizar seus documentos e conversas.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="matter-title">Titulo da Materia</Label>
            <Input
              id="matter-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Auditoria do Contrato Apex MSA"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="matter-desc">Descricao (opcional)</Label>
            <Input
              id="matter-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Breve descricao da materia..."
            />
          </div>
          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={loading}>
              {loading ? <Loader2 size={14} className="animate-spin" /> : "Criar Materia"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
