"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import type { MatterResponse } from "@/lib/types";

export function useMatters() {
  const [matters, setMatters] = useState<MatterResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMatters = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await api.matters.list();
      setMatters(data);
      setError(null);
    } catch (err: any) {
      setError(err.detail || "Erro ao carregar materias");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMatters();
  }, [fetchMatters]);

  const createMatter = async (title: string, description?: string) => {
    const matter = await api.matters.create(title, description);
    setMatters((prev) => [matter, ...prev]);
    return matter;
  };

  return { matters, isLoading, error, createMatter, refetch: fetchMatters };
}
