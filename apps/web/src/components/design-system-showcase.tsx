"use client";

import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Label,
  Skeleton,
} from "@taskflow/ui";
import { Inbox, Sparkles } from "lucide-react";

const TOKENS = [
  { name: "--bg", label: "Background" },
  { name: "--surface", label: "Surface" },
  { name: "--surface-muted", label: "Muted Surface" },
  { name: "--primary", label: "Primary" },
  { name: "--success", label: "Success" },
  { name: "--warning", label: "Warning" },
  { name: "--danger", label: "Danger" },
  { name: "--purple", label: "Purple" },
];

export function DesignSystemShowcase() {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Color Tokens</CardTitle>
          <CardDescription>
            Semantic RGB CSS variables shared across light and dark themes in{" "}
            <code className="font-mono text-xs">@taskflow/ui</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {TOKENS.map((token) => (
              <div
                key={token.name}
                className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[rgb(var(--border))] p-2.5"
              >
                <div
                  className="h-9 w-9 shrink-0 rounded-[var(--radius-sm)] border border-[rgb(var(--border-strong))]"
                  style={{ backgroundColor: `rgb(var(${token.name}))` }}
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-[rgb(var(--text-primary))]">
                    {token.label}
                  </p>
                  <p className="truncate font-mono text-[11px] text-[rgb(var(--text-muted))]">
                    {token.name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Buttons</CardTitle>
          <CardDescription>Variants, sizes, and loading states built with CVA.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
            <Button isLoading>Saving</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Badges & Avatars</CardTitle>
          <CardDescription>Status tones and accessible initials fallback avatars.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Badge tone="neutral">Backlog</Badge>
            <Badge tone="info">To Do</Badge>
            <Badge tone="warning">In Progress</Badge>
            <Badge tone="purple">In Review</Badge>
            <Badge tone="success">Done</Badge>
            <Badge tone="danger">Urgent</Badge>
          </div>
          <div className="flex items-center gap-3">
            <Avatar name="Aarav Mehta" size="sm" />
            <Avatar name="Elena Brooks" size="md" />
            <Avatar name="Marcus Chen" size="lg" />
            <Avatar name="Priya Nair" size="md" />
            <Avatar name="Daniel Rivera" size="md" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Form Controls & Skeletons</CardTitle>
          <CardDescription>Accessible label association and loading placeholders.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ds-sample-input">Workspace name</Label>
            <Input id="ds-sample-input" placeholder="Acme Cloud" />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-9 w-1/3" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Empty State</CardTitle>
          <CardDescription>
            Consistent fallback for filtered lists and new projects.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={<Inbox className="h-5 w-5" aria-hidden="true" />}
            title="No tasks match your filters"
            description="Try clearing your search query or create a new task for this sprint."
            action={
              <Button size="sm" variant="outline">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Reset filters
              </Button>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}
