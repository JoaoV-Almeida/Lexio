"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import type { DocumentResponse } from "@/lib/types";

export function useDocuments(vaultId: string | null) {
  const [documents, setDocuments] = useState<DocumentResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDocuments = useCallback(async () => {
    if (!vaultId) return;
    try {
      setIsLoading(true);
      const data = await api.documents.listByVault(vaultId);
      setDocuments(data);
      setError(null);
    } catch (err: any) {
      setError(err.detail || "Erro ao carregar documentos");
    } finally {
      setIsLoading(false);
    }
  }, [vaultId]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const uploadDocument = async (file: File) => {
    if (!vaultId) throw new Error("Vault ID necessario");
    const doc = await api.documents.upload(vaultId, file);
    setDocuments((prev) => [doc, ...prev]);
    return doc;
  };

  return { documents, isLoading, error, uploadDocument, refetch: fetchDocuments };
}
