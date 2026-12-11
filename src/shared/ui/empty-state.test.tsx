import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Button } from "@/shared/ui/button";
import { EmptyState } from "@/shared/ui/empty-state";

describe("EmptyState", () => {
  it("shows the title and the help line", () => {
    // covers: AC-7
    render(
      <EmptyState
        title="No content matches your filters."
        description="Try clearing the search or choosing a different filter."
      />,
    );

    expect(screen.getByText("No content matches your filters.")).toBeInTheDocument();
    expect(
      screen.getByText("Try clearing the search or choosing a different filter."),
    ).toBeInTheDocument();
  });

  it("shows only the title when no description is given", () => {
    render(<EmptyState title="Select an item from the list." />);

    expect(screen.getByText("Select an item from the list.")).toBeInTheDocument();
    expect(screen.queryByText(/try clearing/i)).not.toBeInTheDocument();
  });

  it("renders the action when one is given", () => {
    render(
      <EmptyState
        title="Nothing here yet"
        action={<Button>Create content</Button>}
      />,
    );

    expect(screen.getByRole("button", { name: "Create content" })).toBeInTheDocument();
  });

  it("renders no action when none is given", () => {
    render(<EmptyState title="Nothing here yet" />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});