"use client";

import { useEffect, useState } from "react";
import { Minus, X } from "lucide-react";
import { Logo } from "./logo";
import { electronWindow } from "@/lib/electron";

// Windows-style maximise icon (two overlapping squares)
function MaximiseIcon({ isMaximized }: { isMaximized: boolean }) {
  if (isMaximized) {
    return (
      <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
        <path d="M3 0H10V7H8V2H3V0ZM0 3H7V10H0V3ZM1 4V9H6V4H1Z" />
      </svg>
    );
  }
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2">
      <rect x="0.6" y="0.6" width="8.8" height="8.8" rx="0.4" />
    </svg>
  );
}

export function TitleBar() {
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    const lexio = (window as any).lexio;
    if (!lexio) return;
    lexio.window.isMaximized().then(setIsMaximized);
    lexio.window.onMaximizeChange(setIsMaximized);
  }, []);

  return (
    <div
      className="h-9 bg-[#0A0908] flex items-center justify-between shrink-0 select-none border-b border-white/5"
      style={{ WebkitAppRegion: "drag" } as React.CSSProperties}
    >
      {/* Logo */}
      <div className="px-4 flex items-center gap-2">
        <div className="w-4 h-4 rounded bg-indigo-600 flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" width="10" height="10">
            <path d="M5 4h2v12h8v2H5V4z" fill="white" fillOpacity="0.9" />
            <path d="M14 8l4 4-4 4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.6" />
          </svg>
        </div>
        <span className="text-[11px] font-bold text-white/60 tracking-wide">Lexio</span>
      </div>

      {/* Window controls — Windows style */}
      <div
        className="flex items-center h-full"
        style={{ WebkitAppRegion: "no-drag" } as React.CSSProperties}
      >
        <button
          onClick={electronWindow.minimize}
          className="w-12 h-full flex items-center justify-center text-white/40 hover:text-white/80 hover:bg-white/8 transition-colors"
          title="Minimizar"
        >
          <Minus size={11} />
        </button>
        <button
          onClick={electronWindow.maximize}
          className="w-12 h-full flex items-center justify-center text-white/40 hover:text-white/80 hover:bg-white/8 transition-colors"
          title={isMaximized ? "Restaurar" : "Maximizar"}
        >
          <MaximiseIcon isMaximized={isMaximized} />
        </button>
        <button
          onClick={electronWindow.close}
          className="w-12 h-full flex items-center justify-center text-white/40 hover:text-white hover:bg-red-600 transition-colors"
          title="Fechar"
        >
          <X size={11} />
        </button>
      </div>
    </div>
  );
}
