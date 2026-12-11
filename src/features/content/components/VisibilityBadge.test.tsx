import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { VisibilityBadge } from "@/features/content/components/VisibilityBadge";

describe("VisibilityBadge", () => {
  it("shows PUBLIC with the info variant", () => {
    // covers: AC-6
    render(<VisibilityBadge value="PUBLIC" />);

    expect(screen.getByText("PUBLIC")).toHaveClass("bg-info-soft");
  });

  it("shows PRIVATE with the neutral variant", () => {
    // covers: AC-6
    render(<VisibilityBadge value="PRIVATE" />);

    expect(screen.getByText("PRIVATE")).toHaveClass("bg-muted");
  });
});
