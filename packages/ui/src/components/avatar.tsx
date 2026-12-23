"use client";

import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cn } from "../lib/utils";

const AVATAR_TINTS = [
  "bg-blue-600/15 text-blue-700 dark:text-blue-300",
  "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300",
  "bg-violet-600/15 text-violet-700 dark:text-violet-300",
  "bg-amber-600/15 text-amber-700 dark:text-amber-300",
  "bg-rose-600/15 text-rose-700 dark:text-rose-300",
  "bg-cyan-600/15 text-cyan-700 dark:text-cyan-300",
];

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function getTint(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_TINTS.length;
  }
  return AVATAR_TINTS[Math.abs(hash)] ?? AVATAR_TINTS[0]!;
}

export interface AvatarProps {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "h-6 w-6 text-[10px]",
  md: "h-8 w-8 text-xs",
  lg: "h-10 w-10 text-sm",
};

export function Avatar({ name, src, size = "md", className }: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      title={name}
      className={cn(
        "relative inline-flex shrink-0 overflow-hidden rounded-full border border-[rgb(var(--border))] select-none",
        sizeClasses[size],
        className,
      )}
    >
      {src ? (
        <AvatarPrimitive.Image src={src} alt={name} className="h-full w-full object-cover" />
      ) : null}
      <AvatarPrimitive.Fallback
        className={cn(
          "flex h-full w-full items-center justify-center font-semibold",
          getTint(name),
        )}
      >
        {getInitials(name)}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
