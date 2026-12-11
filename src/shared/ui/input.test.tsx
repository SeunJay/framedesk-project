import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";

describe("Input", () => {
  it("is found by its label and reports typed text", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <>
        <Label htmlFor="title">Title</Label>
        <Input id="title" onChange={onChange} />
      </>,
    );

    await user.type(screen.getByLabelText("Title"), "Launch");

    expect(onChange).toHaveBeenCalled();
    expect(screen.getByLabelText("Title")).toHaveValue("Launch");
  });

  it("keeps the search type so the browser offers its search affordances", () => {
    render(<Input type="search" aria-label="Search titles" />);

    expect(screen.getByRole("searchbox", { name: "Search titles" })).toHaveAttribute(
      "type",
      "search",
    );
  });

  it("cannot be typed into when disabled", async () => {
    const user = userEvent.setup();
    render(<Input aria-label="Title" disabled defaultValue="Locked" />);

    const input = screen.getByLabelText("Title");
    expect(input).toBeDisabled();
    await user.type(input, "more");

    expect(input).toHaveValue("Locked");
  });

  it("carries the shared focus ring utility", () => {
    // covers: AC-4
    render(<Input aria-label="Title" />);

    expect(screen.getByLabelText("Title")).toHaveClass("focus-ring");
  });
});
