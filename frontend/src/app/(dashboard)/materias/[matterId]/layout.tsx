"use client";

import { Header } from "@/components/layout/header";

export default function MatterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </>
  );
}
