"use client";

import { useState, useCallback } from "react";
import { api } from "@/lib/api";
import type { ClauseResponse } from "@/lib/types";

export function useClauses() {
  const [clauses, setClauses] = useState<ClauseResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchClausesByDocument = useCallback(async (documentId: string) => {
    try {
      setIsLoading(true);
      const data = await api.clauses.listByDocument(documentId);
      setClauses(data);
      setError(null);
    } catch (err: any) {
      setError(err.detail || "Erro ao carregar clausulas");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchClausesForDocuments = useCallback(async (documentIds: string[]) => {
    try {
      setIsLoading(true);
      const allClauses: ClauseResponse[] = [];
      for (const docId of documentIds) {
        try {
          const data = await api.clauses.listByDocument(docId);
          allClauses.push(...data);
        } catch {
          // skip documents with no clauses
        }
      }
      setClauses(allClauses);
      setError(null);
    } catch (err: any) {
      setError(err.detail || "Erro ao carregar clausulas");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateClause = async (clauseId: string, data: Partial<ClauseResponse>) => {
    const updated = await api.clauses.update(clauseId, data);
    setClauses((prev) => prev.map((c) => (c.id === clauseId ? updated : c)));
    return updated;
  };

  return { clauses, isLoading, error, fetchClausesByDocument, fetchClausesForDocuments, updateClause };
}
