import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  /** Optional decorative icon shown above the title. */
  icon?: ReactNode;
  className?: string;
}

export function EmptyState({ title, description, action, icon, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "border-border bg-surface-sunken/60 flex flex-col items-center gap-1.5 rounded-xl border border-dashed px-6 py-10 text-center",
        className,
      )}
    >
      {icon ? (
        <div
          aria-hidden="true"
          className="bg-card text-primary shadow-soft border-border/70 mb-2 grid size-11 place-items-center rounded-xl border [&_svg]:size-5"
        >
          {icon}
        </div>
      ) : null}
      <p className="text-card-foreground text-sm font-medium">{title}</p>
      {description ? (
        <p className="text-muted-foreground max-w-xs text-sm text-pretty">{description}</p>
      ) : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
