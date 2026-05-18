"use client";

import { useState, useRef, useEffect } from "react";
import { useParams } from "next/navigation";
import {
  Sparkles,
  Send,
  ShieldCheck,
  Bookmark,
  MessageSquare,
  Plus,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { useConversations } from "@/hooks/use-conversations";
import { useMessages } from "@/hooks/use-messages";
import type { MessageResponse, CitationSchema } from "@/lib/types";
import { cn } from "@/lib/utils";

function CitationCard({ citation }: { citation: CitationSchema }) {
  return (
    <div className="bg-white border border-[#E8E5DF] rounded-xl p-3 text-xs space-y-1 shadow-sm">
      <div className="flex items-center gap-2 text-[11px] font-bold text-[#2D2B45]">
        <Bookmark size={11} className="text-indigo-500 shrink-0" />
        <span className="truncate">{citation.document_title}</span>
        <span className="text-[#E8E5DF] shrink-0">&bull;</span>
        <span className="text-[#ABA9C0] shrink-0">Trecho {citation.chunk_index}</span>
        <span className="text-[#E8E5DF] shrink-0">&bull;</span>
        <span className="text-indigo-600 font-bold shrink-0">{(citation.score * 100).toFixed(0)}%</span>
      </div>
      <p className="text-[#ABA9C0] italic line-clamp-2 leading-relaxed">&ldquo;{citation.content}&rdquo;</p>
    </div>
  );
}

function MessageBubble({ message }: { message: MessageResponse }) {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex gap-3", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="w-7 h-7 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5 shadow-sm shadow-indigo-100/50">
          <Sparkles size={13} />
        </div>
      )}
      <div className="max-w-2xl space-y-2">
        <div
          className={cn(
            "rounded-2xl px-4 py-3 text-xs leading-relaxed",
            isUser
              ? "bg-indigo-600 text-white rounded-br-sm shadow-sm shadow-indigo-200"
              : "bg-white border border-[#E8E5DF] text-[#2D2B45] rounded-bl-sm shadow-sm shadow-[#E8E5DF]/30"
          )}
        >
          {message.content}
        </div>
        {!isUser && message.citations && message.citations.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold text-[#ABA9C0] uppercase tracking-wider px-1">
              Fontes utilizadas
            </p>
            {message.citations.map((cit, idx) => (
              <CitationCard key={idx} citation={cit} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChatPage() {
  const params   = useParams();
  const matterId = params?.matterId as string;

  const { conversations, isLoading: convsLoading, createConversation } = useConversations(matterId);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const { messages, isLoading: msgsLoading, isSending, sendMessage } = useMessages(activeConversationId);
  const [chatInput, setChatInput]   = useState("");
  const [creatingConv, setCreatingConv] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (conversations.length > 0 && !activeConversationId) {
      setActiveConversationId(conversations[0].id);
    }
  }, [conversations, activeConversationId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!chatInput.trim() || isSending) return;
    const content = chatInput;
    setChatInput("");
    try {
      await sendMessage(content);
    } catch {
      setChatInput(content);
    }
  };

  const handleNewConversation = async () => {
    setCreatingConv(true);
    try {
      const conv = await createConversation("Nova Conversa");
      setActiveConversationId(conv.id);
    } finally {
      setCreatingConv(false);
    }
  };

  if (convsLoading) {
    return (
      <div className="h-full flex flex-col p-6 space-y-4 bg-[#F9F8F6]">
        <Skeleton className="h-9 w-48" />
        <div className="flex-1 space-y-4">
          <Skeleton className="h-16 w-3/4 ml-auto" />
          <Skeleton className="h-24 w-3/4" />
          <Skeleton className="h-16 w-2/3 ml-auto" />
        </div>
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-[#F9F8F6]">
        <EmptyState
          icon={MessageSquare}
          title="Nenhuma conversa iniciada"
          description="Inicie uma conversa com o assistente de IA para analisar contratos, buscar precedentes e revisar cláusulas."
          actionLabel="Iniciar Conversa"
          onAction={handleNewConversation}
        />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[#F9F8F6]">
      {/* Conversation tabs */}
      <div className="px-6 py-2.5 border-b border-[#E8E5DF] flex items-center gap-2 bg-white shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto flex-1">
          {conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => setActiveConversationId(conv.id)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition",
                activeConversationId === conv.id
                  ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                  : "text-[#ABA9C0] hover:bg-[#F9F8F6] hover:text-[#2D2B45]"
              )}
            >
              {conv.title}
            </button>
          ))}
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleNewConversation}
          disabled={creatingConv}
          className="shrink-0"
        >
          {creatingConv ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
        </Button>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-6 py-6 space-y-5 max-w-4xl mx-auto w-full"
      >
        {msgsLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-16 w-3/4 ml-auto" />
            <Skeleton className="h-24 w-3/4" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full py-24">
            <div className="text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mx-auto">
                <Sparkles size={22} className="text-indigo-400" />
              </div>
              <p className="text-xs text-[#ABA9C0] max-w-xs leading-relaxed">
                Pergunte ao Lexio sobre termos de contratos, riscos jurídicos ou redação de cláusulas...
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
        )}
        {isSending && (
          <div className="flex gap-3 justify-start">
            <div className="w-7 h-7 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
              <Sparkles size={13} />
            </div>
            <div className="rounded-2xl rounded-bl-sm px-4 py-3 bg-white border border-[#E8E5DF] shadow-sm">
              <div className="flex items-center gap-2 text-xs text-[#ABA9C0]">
                <Loader2 size={13} className="animate-spin text-indigo-500" />
                <span>Analisando documentos...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 max-w-4xl mx-auto w-full shrink-0">
        <div className="relative rounded-2xl border border-[#E8E5DF] bg-white focus-within:border-indigo-400 focus-within:shadow-md focus-within:shadow-indigo-50/50 shadow-sm transition-all">
          <textarea
            rows={1}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Pergunte sobre contratos, riscos, cláusulas ou solicitações de revisão..."
            className="w-full bg-transparent border-0 outline-none text-xs text-[#0D0C1A] placeholder-[#ABA9C0] py-3.5 px-5 resize-none"
            disabled={!activeConversationId}
          />
          <div className="flex justify-between items-center px-4 pb-2.5 pt-1">
            <span className="text-[10px] text-[#ABA9C0] flex items-center gap-1.5">
              <ShieldCheck size={11} className="text-emerald-500" />
              <span className="font-semibold text-[#6B6882]">Auditor anti-alucinação ativo</span>
            </span>
            <Button
              onClick={handleSend}
              size="sm"
              disabled={!chatInput.trim() || isSending || !activeConversationId}
              className="gap-1.5 h-7 px-3"
            >
              <span>Enviar</span>
              <Send size={11} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
