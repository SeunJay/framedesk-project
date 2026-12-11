import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { StatusBadge } from "@/features/content/components/StatusBadge";

describe("StatusBadge", () => {
  it.each([
    ["DRAFT", "bg-muted"],
    ["PUBLISHED", "bg-success-soft"],
    ["ARCHIVED", "bg-transparent"],
  ] as const)("shows the publication status %s with its semantic variant", (value, surface) => {
    // covers: AC-6
    render(<StatusBadge kind="publication" value={value} />);

    const badge = screen.getByText(value);
    expect(badge).toHaveClass(surface);
  });

  it.each([
    ["READY", "bg-success-soft"],
    ["PROCESSING", "bg-warning-soft"],
    ["FAILED", "bg-danger-soft"],
  ] as const)("shows the processing status %s with its semantic variant", (value, surface) => {
    // covers: AC-6
    render(<StatusBadge kind="processing" value={value} />);

    expect(screen.getByText(value)).toHaveClass(surface);
  });

  it("shows the raw status value as its text", () => {
    render(<StatusBadge kind="publication" value="PUBLISHED" />);

    expect(screen.getByText("PUBLISHED")).toBeInTheDocument();
  });
});
