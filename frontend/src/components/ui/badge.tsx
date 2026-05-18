import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border transition-colors",
  {
    variants: {
      variant: {
        default:  "border-transparent bg-indigo-50 text-indigo-700",
        critical: "bg-red-50 text-red-700 border-red-200",
        medium:   "bg-amber-50 text-amber-700 border-amber-200",
        low:      "bg-emerald-50 text-emerald-700 border-emerald-200",
        outline:  "text-[#6B6882] border-[#E8E5DF] bg-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
