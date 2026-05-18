"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Sidebar } from "@/components/layout/sidebar";
import { TitleBar } from "@/components/layout/titlebar";
import { isElectron } from "@/lib/electron";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [inElectron, setInElectron] = useState(false);

  useEffect(() => {
    setInElectron(isElectron());
  }, []);

  useEffect(() => {
    if (!isLoading && !user) router.push("/login");
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex flex-col h-screen overflow-hidden">
        {inElectron && (
          <div className="h-9 bg-[#0A0908] border-b border-white/5 shrink-0" />
        )}
        <div className="flex flex-1 overflow-hidden">
          <div className="w-64 sidebar-dark shrink-0 flex flex-col">
            <div className="px-4 py-4 border-b border-white/5">
              <div className="h-8 w-32 rounded-xl bg-white/8 animate-pulse" />
            </div>
            <div className="flex-1 px-3 py-4 space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-9 rounded-lg bg-white/5 animate-pulse" />
              ))}
            </div>
          </div>
          <div className="flex-1 bg-lx-bg p-10 space-y-4">
            <div className="h-8 w-64 rounded-xl bg-lx-bg-subtle animate-pulse" />
            <div className="h-64 w-full rounded-2xl bg-lx-bg-subtle animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-lx-bg">
      {inElectron && <TitleBar />}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col h-full overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
