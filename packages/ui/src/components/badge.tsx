import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

export const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full font-medium whitespace-nowrap border",
  {
    variants: {
      tone: {
        neutral:
          "border-[rgb(var(--border))] bg-[rgb(var(--surface-muted))] text-[rgb(var(--text-secondary))]",
        info: "border-[rgb(var(--info)/0.25)] bg-[rgb(var(--info)/0.1)] text-[rgb(var(--info))]",
        success:
          "border-[rgb(var(--success)/0.25)] bg-[rgb(var(--success)/0.1)] text-[rgb(var(--success))]",
        warning:
          "border-[rgb(var(--warning)/0.25)] bg-[rgb(var(--warning)/0.1)] text-[rgb(var(--warning))]",
        danger:
          "border-[rgb(var(--danger)/0.25)] bg-[rgb(var(--danger)/0.1)] text-[rgb(var(--danger))]",
        purple:
          "border-[rgb(var(--purple)/0.25)] bg-[rgb(var(--purple)/0.1)] text-[rgb(var(--purple))]",
      },
      size: {
        sm: "px-2 py-0.5 text-[11px] leading-4",
        md: "px-2.5 py-0.5 text-xs leading-5",
      },
    },
    defaultVariants: {
      tone: "neutral",
      size: "md",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, size, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone, size }), className)} {...props} />;
}
