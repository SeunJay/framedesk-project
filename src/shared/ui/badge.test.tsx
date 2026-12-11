import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Badge } from "@/shared/ui/badge";

describe("Badge", () => {
  it("renders its text", () => {
    render(<Badge>DRAFT</Badge>);

    expect(screen.getByText("DRAFT")).toBeInTheDocument();
  });

  it("uses the neutral variant by default", () => {
    render(<Badge>DRAFT</Badge>);

    expect(screen.getByText("DRAFT")).toHaveClass("bg-muted");
  });

  it.each([
    ["success", "bg-success-soft"],
    ["warning", "bg-warning-soft"],
    ["danger", "bg-danger-soft"],
    ["info", "bg-info-soft"],
    ["outline", "bg-transparent"],
  ] as const)("applies the %s variant surface", (variant, expectedClass) => {
    // covers: AC-6
    render(<Badge variant={variant}>{variant}</Badge>);

    expect(screen.getByText(variant)).toHaveClass(expectedClass);
  });

  it("keeps a caller className alongside the variant classes", () => {
    render(<Badge className="ml-2">PUBLIC</Badge>);

    const badge = screen.getByText("PUBLIC");
    expect(badge).toHaveClass("ml-2");
    expect(badge).toHaveClass("bg-muted");
  });
});
