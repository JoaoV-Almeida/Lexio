"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import type { ConversationResponse } from "@/lib/types";

export function useConversations(matterId: string | null) {
  const [conversations, setConversations] = useState<ConversationResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchConversations = useCallback(async () => {
    if (!matterId) return;
    try {
      setIsLoading(true);
      const data = await api.conversations.listByMatter(matterId);
      setConversations(data);
      setError(null);
    } catch (err: any) {
      setError(err.detail || "Erro ao carregar conversas");
    } finally {
      setIsLoading(false);
    }
  }, [matterId]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  const createConversation = async (title: string) => {
    if (!matterId) throw new Error("Matter ID necessario");
    const conv = await api.conversations.create(matterId, title);
    setConversations((prev) => [conv, ...prev]);
    return conv;
  };

  return { conversations, isLoading, error, createConversation, refetch: fetchConversations };
}
