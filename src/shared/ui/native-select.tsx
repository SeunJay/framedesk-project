import * as React from "react";
import { ChevronDownIcon } from "lucide-react";

import { cn } from "@/shared/lib/utils";

const NativeSelect = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => {
  return (
    <span className="relative block w-full min-w-0">
      <select
        ref={ref}
        className={cn(
          "focus-ring border-input bg-card text-card-foreground shadow-soft hover:border-primary/40 flex h-10 w-full min-w-0 cursor-pointer appearance-none truncate rounded-lg border px-3 py-1 pr-8 text-sm transition-colors disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDownIcon
        aria-hidden="true"
        className="text-muted-foreground pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2"
      />
    </span>
  );
});
NativeSelect.displayName = "NativeSelect";

export { NativeSelect };
