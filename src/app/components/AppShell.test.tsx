import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { AppShell } from "@/app/components/AppShell";

describe("AppShell", () => {
  it("shows the app name as the top level heading", () => {
    render(<AppShell header={null}>Body</AppShell>);

    expect(screen.getByRole("heading", { level: 1, name: "FrameDesk" })).toBeInTheDocument();
  });

  it("renders the header slot and the children", () => {
    render(
      <AppShell header={<nav aria-label="Workspace controls">Controls</nav>}>
        <section aria-label="Content list">Rows</section>
      </AppShell>,
    );

    expect(screen.getByRole("navigation", { name: "Workspace controls" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Content list" })).toBeInTheDocument();
  });

  it("keeps the page inside a centred max width with a phone side gutter", () => {
    // covers: AC-5
    render(<AppShell header={null}>Body</AppShell>);

    const shell = screen.getByTestId("app-shell");
    expect(shell).toHaveClass("mx-auto", "max-w-[72rem]", "px-4");
  });
});
