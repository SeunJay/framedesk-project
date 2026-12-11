import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Label } from "@/shared/ui/label";
import { NativeSelect } from "@/shared/ui/native-select";

describe("NativeSelect", () => {
  it("stays a native select element", () => {
    render(
      <NativeSelect aria-label="Workspace" defaultValue="ws-alpha">
        <option value="ws-alpha">Alpha</option>
        <option value="ws-beta">Beta</option>
      </NativeSelect>,
    );

    expect(screen.getByLabelText("Workspace").tagName).toBe("SELECT");
  });

  it("reports the chosen option to onChange", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <NativeSelect aria-label="Role" defaultValue="OWNER" onChange={onChange}>
        <option value="OWNER">Owner</option>
        <option value="EDITOR">Editor</option>
        <option value="VIEWER">Viewer</option>
      </NativeSelect>,
    );

    await user.selectOptions(screen.getByLabelText("Role"), "EDITOR");

    expect(onChange).toHaveBeenCalled();
    expect(screen.getByLabelText("Role")).toHaveValue("EDITOR");
  });

  it("is found by a wrapping label", () => {
    render(
      <Label>
        Visibility
        <NativeSelect defaultValue="PUBLIC">
          <option value="PUBLIC">Public</option>
          <option value="PRIVATE">Private</option>
        </NativeSelect>
      </Label>,
    );

    expect(screen.getByLabelText("Visibility")).toHaveValue("PUBLIC");
  });

  it("cannot be changed when disabled", async () => {
    const user = userEvent.setup();
    render(
      <NativeSelect aria-label="Visibility" defaultValue="PUBLIC" disabled>
        <option value="PUBLIC">Public</option>
        <option value="PRIVATE">Private</option>
      </NativeSelect>,
    );

    const select = screen.getByLabelText("Visibility");
    expect(select).toBeDisabled();
    await user.selectOptions(select, "PRIVATE");

    expect(select).toHaveValue("PUBLIC");
  });

  it("hides the decorative chevron from assistive technology", () => {
    const { container } = render(
      <NativeSelect aria-label="Role">
        <option value="OWNER">Owner</option>
      </NativeSelect>,
    );

    const chevron = container.querySelector("svg");
    expect(chevron).not.toBeNull();
    expect(chevron).toHaveAttribute("aria-hidden", "true");
  });

  it("carries the shared focus ring utility", () => {
    // covers: AC-4
    render(
      <NativeSelect aria-label="Role">
        <option value="OWNER">Owner</option>
      </NativeSelect>,
    );

    expect(screen.getByLabelText("Role")).toHaveClass("focus-ring");
  });
});
