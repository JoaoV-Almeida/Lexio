"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import type { MessageResponse } from "@/lib/types";

export function useMessages(conversationId: string | null) {
  const [messages, setMessages] = useState<MessageResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = useCallback(async () => {
    if (!conversationId) return;
    try {
      setIsLoading(true);
      const data = await api.messages.listByConversation(conversationId);
      setMessages(data);
      setError(null);
    } catch (err: any) {
      setError(err.detail || "Erro ao carregar mensagens");
    } finally {
      setIsLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const sendMessage = async (content: string) => {
    if (!conversationId) throw new Error("Conversation ID necessario");
    setIsSending(true);
    try {
      const userMsg: MessageResponse = {
        id: `temp-${Date.now()}`,
        conversation_id: conversationId,
        role: "user",
        content,
        citations: [],
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);

      const response = await api.messages.send(conversationId, content);
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== userMsg.id),
        userMsg,
        response,
      ]);
      return response;
    } catch (err: any) {
      setMessages((prev) => prev.filter((m) => !m.id.startsWith("temp-")));
      throw err;
    } finally {
      setIsSending(false);
    }
  };

  return { messages, isLoading, isSending, error, sendMessage, refetch: fetchMessages };
}
