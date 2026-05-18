"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import type { VaultResponse } from "@/lib/types";

export function useVaults(matterId: string | null) {
  const [vaults, setVaults] = useState<VaultResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVaults = useCallback(async () => {
    if (!matterId) return;
    try {
      setIsLoading(true);
      const data = await api.vaults.listByMatter(matterId);
      setVaults(data);
      setError(null);
    } catch (err: any) {
      setError(err.detail || "Erro ao carregar vaults");
    } finally {
      setIsLoading(false);
    }
  }, [matterId]);

  useEffect(() => {
    fetchVaults();
  }, [fetchVaults]);

  const createVault = async (name: string, description?: string) => {
    if (!matterId) throw new Error("Matter ID necessario");
    const vault = await api.vaults.create(name, matterId, description);
    setVaults((prev) => [vault, ...prev]);
    return vault;
  };

  return { vaults, isLoading, error, createVault, refetch: fetchVaults };
}
