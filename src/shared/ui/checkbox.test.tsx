import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Checkbox } from "@/shared/ui/checkbox";
import { Label } from "@/shared/ui/label";

describe("Checkbox", () => {
  it("is found by its label and toggles on click", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <>
        <Checkbox id="slow" onCheckedChange={onCheckedChange} />
        <Label htmlFor="slow">Slow list replies</Label>
      </>,
    );

    const checkbox = screen.getByRole("checkbox", { name: "Slow list replies" });
    expect(checkbox).not.toBeChecked();
    await user.click(checkbox);

    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(checkbox).toBeChecked();
  });

  it("toggles with the space key when focused", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <>
        <Checkbox id="timeout" onCheckedChange={onCheckedChange} />
        <Label htmlFor="timeout">Timeout next publish</Label>
      </>,
    );

    await user.tab();
    expect(screen.getByRole("checkbox", { name: "Timeout next publish" })).toHaveFocus();
    await user.keyboard(" ");

    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("does not toggle when disabled", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <>
        <Checkbox id="drop" disabled onCheckedChange={onCheckedChange} />
        <Label htmlFor="drop">Drop role on next publish</Label>
      </>,
    );

    const checkbox = screen.getByRole("checkbox", { name: "Drop role on next publish" });
    expect(checkbox).toBeDisabled();
    await user.click(checkbox);

    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("carries the shared focus ring utility", () => {
    // covers: AC-4
    render(
      <>
        <Checkbox id="processing" />
        <Label htmlFor="processing">Force video processing</Label>
      </>,
    );

    expect(screen.getByRole("checkbox", { name: "Force video processing" })).toHaveClass(
      "focus-ring",
    );
  });
});
