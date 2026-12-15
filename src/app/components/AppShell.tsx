import type { ReactNode } from "react";
import { ClapperboardIcon } from "lucide-react";

export function AppShell({ header, children }: { header: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-border/60 bg-background/80 z-30 border-b backdrop-blur-xl md:sticky md:top-0">
        <div className="mx-auto flex w-full max-w-[72rem] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="bg-brand text-primary-foreground shadow-primary grid size-9 shrink-0 place-items-center rounded-xl"
            >
              <ClapperboardIcon className="size-[1.125rem]" strokeWidth={2.25} />
            </span>
            <div className="min-w-0">
              <h1 className="text-card-foreground text-lg leading-tight font-semibold tracking-tight">
                FrameDesk
              </h1>
              <p className="text-muted-foreground hidden truncate text-xs sm:block">
                Browse, edit and publish content across your workspaces.
              </p>
            </div>
          </div>
          {header ? <div className="w-full min-w-0 md:ml-auto md:w-auto">{header}</div> : null}
        </div>
      </header>

      <main
        data-testid="app-shell"
        className="mx-auto w-full max-w-[72rem] flex-1 px-4 py-6 md:px-6 md:py-8"
      >
        {children}
      </main>

      <footer className="border-border/60 border-t">
        <div className="text-muted-foreground mx-auto flex w-full max-w-[72rem] flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs md:px-6">
          <span>FrameDesk content workspace</span>
          <span>Data served by a local mock GraphQL service</span>
        </div>
      </footer>
    </div>
  );
}
