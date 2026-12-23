import * as React from "react";
import { cn } from "../lib/utils";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-[rgb(var(--border-strong))] bg-[rgb(var(--surface))] px-6 py-12 text-center",
        className,
      )}
    >
      {icon ? (
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[rgb(var(--surface-muted))] text-[rgb(var(--text-secondary))]">
          {icon}
        </div>
      ) : null}
      <h3 className="text-sm font-semibold text-[rgb(var(--text-primary))]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-[rgb(var(--text-secondary))]">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
