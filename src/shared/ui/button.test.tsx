import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Button } from "@/shared/ui/button";

describe("Button", () => {
  it("renders a native button with its visible text as the accessible name", () => {
    render(<Button>Publish</Button>);

    const button = screen.getByRole("button", { name: "Publish" });
    expect(button.tagName).toBe("BUTTON");
    expect(button).toHaveAttribute("type", "button");
  });

  it("calls onClick when clicked", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Retry</Button>);

    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not call onClick when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Publish
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Publish" });
    expect(button).toBeDisabled();
    await user.click(button);

    expect(onClick).not.toHaveBeenCalled();
  });

  it("is reachable by keyboard and activates with Enter", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save changes</Button>);

    await user.tab();
    expect(screen.getByRole("button", { name: "Save changes" })).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("carries the shared focus ring utility so keyboard focus is visible", () => {
    // covers: AC-4
    render(<Button>Publish</Button>);

    expect(screen.getByRole("button", { name: "Publish" })).toHaveClass("focus-ring");
  });

  it("renders its child element instead of a button when asChild is set", () => {
    render(
      <Button asChild>
        <a href="/content">Open content</a>
      </Button>,
    );

    const link = screen.getByRole("link", { name: "Open content" });
    expect(link.tagName).toBe("A");
    expect(link).toHaveClass("focus-ring");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});