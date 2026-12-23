import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Avatar } from "./avatar";
import { Badge } from "./badge";
import { Button } from "./button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import { EmptyState } from "./empty-state";
import { Input, Label, NativeSelect, Textarea } from "./input";
import { Skeleton } from "./skeleton";

describe("@taskflow/ui components", () => {
  it("renders Button variants, handles clicks, and disables when loading", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(<Button onClick={onClick}>Save</Button>);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button variant="danger" isLoading onClick={onClick}>
        Deleting
      </Button>,
    );
    const loadingBtn = screen.getByRole("button", { name: "Deleting" });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute("aria-busy", "true");
  });

  it("supports Button asChild rendering", () => {
    render(
      <Button asChild variant="outline">
        <a href="/docs">Docs</a>
      </Button>,
    );
    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("href", "/docs");
  });

  it("renders Badge tones and Avatar initials fallback", () => {
    render(
      <div>
        <Badge tone="success">Done</Badge>
        <Badge tone="danger" size="sm">
          Urgent
        </Badge>
        <Avatar name="Aarav Mehta" size="lg" />
      </div>,
    );
    expect(screen.getByText("Done")).toBeInTheDocument();
    expect(screen.getByText("Urgent")).toBeInTheDocument();
    expect(screen.getByText("AM")).toBeInTheDocument();
  });

  it("renders Card, EmptyState, Skeleton, and form primitives", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardDescription>Configure workspace</CardDescription>
        </CardHeader>
        <CardContent>
          <Label htmlFor="name">Name</Label>
          <Input id="name" placeholder="Acme" />
          <Textarea aria-label="Bio" />
          <NativeSelect aria-label="Role">
            <option value="ADMIN">Admin</option>
          </NativeSelect>
          <Skeleton data-testid="skel" />
          <EmptyState title="Nothing here" description="Try again" action={<Button>Add</Button>} />
        </CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>,
    );

    expect(screen.getByText("Settings")).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toBeInTheDocument();
    expect(screen.getByTestId("skel")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.getByText("Footer")).toBeInTheDocument();
  });

  it("opens and closes an accessible Dialog", async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger asChild>
          <Button>Open</Button>
        </DialogTrigger>
        <DialogContent variant="drawer">
          <DialogHeader>
            <DialogTitle>Task Details</DialogTitle>
            <DialogDescription>Edit task fields</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>,
    );

    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Task Details")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
