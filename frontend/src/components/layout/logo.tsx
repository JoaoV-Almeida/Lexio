import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md";
  className?: string;
  dark?: boolean;
}

export function Logo({ size = "md", className, dark = false }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        className={cn(
          "rounded-xl flex items-center justify-center glow-active shrink-0",
          "bg-gradient-to-br from-indigo-500 to-indigo-700",
          "shadow-lg shadow-indigo-500/30",
          size === "sm" ? "w-7 h-7" : "w-9 h-9"
        )}
      >
        {/* Logomark: stylized "L" with a scale motif */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={cn("text-white", size === "sm" ? "w-3.5 h-3.5" : "w-4.5 h-4.5")}
          width={size === "sm" ? 14 : 18}
          height={size === "sm" ? 14 : 18}
        >
          <path
            d="M5 4h2v12h8v2H5V4z"
            fill="currentColor"
            fillOpacity="0.9"
          />
          <path
            d="M14 8l4 4-4 4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.6"
          />
        </svg>
      </div>
      <div className="leading-none">
        <span
          className={cn(
            "font-display font-bold tracking-tight block",
            size === "sm" ? "text-sm" : "text-base",
            dark ? "text-white" : "text-[#0D0C1A]"
          )}
        >
          Lexio
        </span>
        <span
          className={cn(
            "font-semibold uppercase tracking-[0.08em] block",
            size === "sm" ? "text-[8px] mt-0.5" : "text-[9px] mt-0.5",
            dark ? "text-indigo-400" : "text-indigo-500"
          )}
        >
          Legal AI Platform
        </span>
      </div>
    </div>
  );
}
