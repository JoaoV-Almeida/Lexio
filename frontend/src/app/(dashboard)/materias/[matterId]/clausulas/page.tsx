"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Table, CheckCircle, AlertTriangle, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { useVaults } from "@/hooks/use-vaults";
import { useDocuments } from "@/hooks/use-documents";
import { useClauses } from "@/hooks/use-clauses";
import type { ClauseResponse } from "@/lib/types";

const riskVariantMap: Record<string, "critical" | "medium" | "low"> = {
  critical: "critical",
  high: "critical",
  medium: "medium",
  low: "low",
};

const riskLabelMap: Record<string, string> = {
  critical: "Critico",
  high: "Alto",
  medium: "Medio",
  low: "Baixo",
};

function ClauseRow({ clause }: { clause: ClauseResponse }) {
  return (
    <tr>
      <td className="font-bold text-slate-800 text-xs">{clause.clause_type}</td>
      <td className="max-w-md">
        <p className="truncate hover:text-clip hover:whitespace-normal transition cursor-pointer text-slate-600 font-medium">
          {clause.original_text}
        </p>
      </td>
      <td>
        <Badge variant={riskVariantMap[clause.risk_level] || "low"}>
          {riskLabelMap[clause.risk_level] || clause.risk_level}
        </Badge>
      </td>
      <td>
        <div className="flex items-center gap-1.5">
          {clause.is_compliant ? (
            <>
              <CheckCircle size={14} className="text-emerald-600" />
              <span className="text-xs text-emerald-700 font-bold">Conforme</span>
            </>
          ) : (
            <>
              <AlertTriangle size={14} className="text-amber-500" />
              <span className="text-xs text-amber-700 font-bold">Fora do Playbook</span>
            </>
          )}
        </div>
      </td>
      <td className="max-w-xs text-slate-500 text-xs leading-relaxed">
        {clause.deviation_explanation || "—"}
      </td>
      <td className="text-blue-700 text-xs italic font-semibold">
        {clause.mitigation_suggestion || "—"}
      </td>
    </tr>
  );
}

export default function ClausulasPage() {
  const params = useParams();
  const matterId = params?.matterId as string;

  const { vaults, isLoading: vaultsLoading } = useVaults(matterId);
  const firstVaultId = vaults.length > 0 ? vaults[0].id : null;
  const { documents, isLoading: docsLoading } = useDocuments(firstVaultId);
  const { clauses, isLoading: clausesLoading, fetchClausesForDocuments } = useClauses();

  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (documents.length > 0 && !loaded) {
      const docIds = documents.map((d) => d.id);
      fetchClausesForDocuments(docIds);
      setLoaded(true);
    }
  }, [documents, loaded, fetchClausesForDocuments]);

  const isLoading = vaultsLoading || docsLoading || clausesLoading;

  if (isLoading) {
    return (
      <div className="h-full flex flex-col p-6">
        <Skeleton className="h-6 w-64 mb-2" />
        <Skeleton className="h-4 w-96 mb-6" />
        <div className="space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );
  }

  if (clauses.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <EmptyState
          icon={Table}
          title="Nenhuma clausula extraida"
          description="Envie documentos ao vault e pergunte ao assistente para revisar. As clausulas serao extraidas automaticamente."
        />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-6 overflow-hidden bg-[#F9F8F6]">
      <div className="mb-4">
        <h2 className="font-display font-bold text-lg text-[#0D0C1A] tracking-tight">Revisão Interativa de Cláusulas</h2>
        <p className="text-xs text-[#ABA9C0]">
          Painel de alta granularidade mapeando as cláusulas extraídas, pontuações de risco e desvios do playbook institucional.
        </p>
      </div>

      <div className="flex-1 overflow-auto border border-[#E8E5DF] rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left border-collapse review-table">
          <thead>
            <tr>
              <th className="w-48">Tipo de Clausula</th>
              <th>Clausula Extraida</th>
              <th className="w-32">Nivel de Risco</th>
              <th className="w-36">Status</th>
              <th>Explicacao do Desvio</th>
              <th>Acao de Mitigacao</th>
            </tr>
          </thead>
          <tbody>
            {clauses.map((c) => (
              <ClauseRow key={c.id} clause={c} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
