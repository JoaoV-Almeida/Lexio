import * as React from "react";
import { cn } from "@/lib/utils";

const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      "text-[10px] font-bold text-slate-500 uppercase tracking-wide",
      className
    )}
    {...props}
  />
));
Label.displayName = "Label";

export { Label };
