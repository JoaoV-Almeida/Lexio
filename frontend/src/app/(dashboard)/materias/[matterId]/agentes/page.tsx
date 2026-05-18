"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface AgentNode {
  id: string;
  name: string;
  enabled: boolean;
  desc: string;
}

const defaultNodes: AgentNode[] = [
  {
    id: "rag",
    name: "Busca Hibrida RAG",
    enabled: true,
    desc: "Injeta vetores semanticos (pgvector) e termos textuais no contexto.",
  },
  {
    id: "playbook",
    name: "Auditor do Playbook",
    enabled: true,
    desc: "Compara as disposicoes contratuais contra o playbook ativo da empresa.",
  },
  {
    id: "evaluator",
    name: "Auditor Anti-Alucinacao",
    enabled: true,
    desc: "Garante e valida que as respostas sejam 100% ancoradas nos documentos fonte.",
  },
];

function AgentNodeCard({
  node,
  index,
  onToggle,
}: {
  node: AgentNode;
  index: number;
  onToggle: () => void;
}) {
  return (
    <div
      className={cn(
        "p-6 border relative flex flex-col gap-4 min-h-[220px] justify-between rounded-2xl shadow-sm transition-all flex-1",
        node.enabled
          ? "border-indigo-200 bg-white shadow-md shadow-indigo-50/60"
          : "border-[#E8E5DF] bg-[#F9F8F6] opacity-60"
      )}
    >
      <div className="absolute top-4 right-4">
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={node.enabled}
            onChange={onToggle}
            className="sr-only peer"
          />
          <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
        </label>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              "w-2 h-2 rounded-full",
              node.enabled ? "bg-indigo-600" : "bg-[#ABA9C0]"
            )}
          />
          <h3 className="font-display font-bold text-sm text-[#0D0C1A]">{node.name}</h3>
        </div>
        <p className="text-xs text-[#6B6882] leading-relaxed">{node.desc}</p>
      </div>

      <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
        <span className="font-bold">ESTAGIO {index + 1}</span>
        <span
          className={cn(
            "font-bold uppercase tracking-wider",
            node.enabled ? "text-blue-600" : "text-slate-400"
          )}
        >
          {node.enabled ? "ATIVO" : "IGNORADO"}
        </span>
      </div>
    </div>
  );
}

export default function AgentesPage() {
  const [nodes, setNodes] = useState<AgentNode[]>(defaultNodes);

  const toggleNode = (id: string) => {
    setNodes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, enabled: !n.enabled } : n))
    );
  };

  return (
    <div className="h-full flex flex-col p-6 overflow-hidden">
      <div className="mb-6">
        <h2 className="font-display font-bold text-lg text-[#0D0C1A] tracking-tight">
          Construtor de Agentes LangGraph
        </h2>
        <p className="text-xs text-[#ABA9C0]">
          Ative ou desative os nós de execução da máquina de estados do agente jurídico.
        </p>
      </div>

      <div className="flex-1 flex items-center justify-center overflow-x-auto">
        <div className="flex items-center gap-4 max-w-5xl w-full p-4">
          <AgentNodeCard
            node={nodes[0]}
            index={0}
            onToggle={() => toggleNode(nodes[0].id)}
          />
          <ArrowRight size={24} className="text-slate-300 shrink-0 animate-pulse" />
          <AgentNodeCard
            node={nodes[1]}
            index={1}
            onToggle={() => toggleNode(nodes[1].id)}
          />
          <ArrowRight size={24} className="text-slate-300 shrink-0 animate-pulse" />
          <AgentNodeCard
            node={nodes[2]}
            index={2}
            onToggle={() => toggleNode(nodes[2].id)}
          />
        </div>
      </div>
    </div>
  );
}
