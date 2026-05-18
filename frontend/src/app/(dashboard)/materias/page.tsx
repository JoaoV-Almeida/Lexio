"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { FolderOpen } from "lucide-react";
import { useMatters } from "@/hooks/use-matters";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/lib/constants";

export default function MateriasPage() {
  const router = useRouter();
  const { matters, isLoading } = useMatters();

  useEffect(() => {
    if (!isLoading) {
      router.replace(ROUTES.DASHBOARD);
    }
  }, [isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="space-y-4 w-64">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-10 w-32 mx-auto" />
        </div>
      </div>
    );
  }

  if (matters.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <EmptyState
          icon={FolderOpen}
          title="Bem-vindo ao Praetor"
          description="Crie sua primeira materia juridica usando o botao + na barra lateral para comecar a trabalhar."
        />
      </div>
    );
  }

  return null;
}
