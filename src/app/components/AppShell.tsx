import type { ReactNode } from "react";

export function AppShell({ header, children }: { header: ReactNode; children: ReactNode }) {
  return (
    <main data-testid="app-shell" className="mx-auto w-full max-w-[72rem] px-4 py-6 md:px-6">
      <header className="mb-6 grid gap-2">
        <h1 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">FrameDesk</h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          Browse, edit and publish content across your workspaces.
        </p>
        {header}
      </header>
      {children}
    </main>
  );
}
