# 0002. Design system and UI foundation

**Date**: 2026-12-11
**Status**: In Progress

## Summary

FrameDesk gets one design system: Tailwind CSS v4 for styling, shadcn/ui for the shared controls, and a feature based folder layout. The current plain CSS UI moves onto this system in the same feature, so the app keeps one look and one set of controls. The purple brand and the system dark mode stay. The result is a small, accessible set of controls that every later screen reuses.

## Requirements

**User stories**:

- As a developer on FrameDesk, I want one set of shared controls and tokens so that every screen looks and behaves the same.
- As a reviewer, I want clear focus and readable layouts at phone and desktop widths so that I can use the app with a keyboard and on any screen.
- As a developer, I want a feature based folder layout so that I can find and change one area without reading the whole app.

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):

- **AC-1**: Tailwind CSS v4 is installed with the Vite plugin, `src/index.css` imports Tailwind, and `npm run build` passes with no PostCSS config.
- **AC-2**: shadcn is initialized with `components.json` pointing at `@/shared/ui` and `@/shared/lib/utils`, and the core components (Button, Input, Label, Checkbox, Badge, Card, Alert, Skeleton) plus `NativeSelect` and `EmptyState` exist in `src/shared/ui`.
- **AC-3**: The theme keeps the current purple brand and the light and dark palettes as shadcn CSS variables in `src/index.css`; dark mode follows the system preference with no toggle.
- **AC-4**: Every interactive control shows a 3px focus ring with a 2px offset on keyboard focus, in both light and dark themes.
- **AC-5**: The app shell uses a two column layout at 768px and up (list left, detail right) and a single column below 768px, with no horizontal scroll or overlap at 320px, 768px and 1280px.
- **AC-6**: Status, visibility and processing badges use the semantic variants (neutral, success, warning, danger, info) and stay readable in both themes.
- **AC-7**: Loading states use Skeleton placeholders with a screen reader status text; empty states use the shared EmptyState; error states use the Alert with a retry action.
- **AC-8**: The source tree follows `src/app`, `src/features/{workspaces,content,permissions,scenarios}` and `src/shared/{ui,lib,graphql,scenario,test}`; imports use the `@/` alias; no feature imports another feature's internals.
- **AC-9**: The existing UI tests still pass, with only the changes the new DOM requires, and the app stays runnable after each migration step.
- **AC-10**: Prettier sorts Tailwind classes with `prettier-plugin-tailwindcss`, and `npm run format:check` passes.

## Decision

**Chosen option**: Option 1: Tailwind CSS v4, shadcn/ui and feature folders

Adopt Tailwind CSS v4 with the Vite plugin, shadcn/ui as the source for the shared controls in `src/shared/ui`, and a feature based `src` layout, and migrate the existing plain CSS UI in this feature.

**Implementation skills**: `vite` (`antfu/skills`, `.claude/skills/vite/`) · `vitest` (`antfu/skills`, `.claude/skills/vitest/`) · `apollo-client` (`apollographql/skills`, `.claude/skills/apollo-client/`)

## Feature design

**Design token model**:
No data entities. The model is the token set, moved from `src/styles/tokens.css` into shadcn variable names in `src/index.css`. The `@theme inline` block maps each variable to a Tailwind utility (`bg-background`, `text-foreground`, `border-border`, `ring-ring`, and so on).

| Token                      | Light     | Dark      | Used for            |
| -------------------------- | --------- | --------- | ------------------- |
| `--background`             | `#f7f5f8` | `#16121d` | page background     |
| `--foreground`             | `#3f3a4a` | `#d6d0e0` | body text           |
| `--card`                   | `#ffffff` | `#211a2e` | panels and cards    |
| `--card-foreground`        | `#171221` | `#f5f2fa` | card text           |
| `--primary`                | `#6d28d9` | `#a78bfa` | primary actions     |
| `--primary-foreground`     | `#ffffff` | `#171221` | text on primary     |
| `--secondary`              | `#ede9fe` | `#2e1065` | secondary surfaces  |
| `--secondary-foreground`   | `#5b21b6` | `#c4b5fd` | text on secondary   |
| `--muted`                  | `#f1eef4` | `#2a2238` | muted surfaces      |
| `--muted-foreground`       | `#5b5566` | `#b8b0c6` | muted text          |
| `--accent`                 | `#ede9fe` | `#2e1065` | hover and selected  |
| `--accent-foreground`      | `#5b21b6` | `#c4b5fd` | text on accent      |
| `--destructive`            | `#b91c1c` | `#fca5a5` | errors              |
| `--destructive-foreground` | `#ffffff` | `#171221` | text on destructive |
| `--border`                 | `#d9d3e0` | `#3b334d` | borders             |
| `--input`                  | `#d9d3e0` | `#3b334d` | input borders       |
| `--ring`                   | `#2563eb` | `#93c5fd` | focus ring          |
| `--success`                | `#166534` | `#86efac` | success text        |
| `--success-soft`           | `#f0fdf4` | `#052e16` | success surface     |
| `--warning`                | `#92400e` | `#fcd34d` | warning text        |
| `--warning-soft`           | `#fffbeb` | `#451a03` | warning surface     |
| `--info`                   | `#1d4ed8` | `#93c5fd` | info text           |
| `--info-soft`              | `#eff6ff` | `#172554` | info surface        |
| `--radius`                 | `10px`    | `10px`    | corner radius       |

**Control states**:

- Default, hover, focus visible, disabled, loading, error and empty.
- Focus visible: a 3px ring in `--ring` with a 2px offset in `--background`, on every interactive control.
- Disabled: 50% opacity, not clickable, with a reason where the state is not obvious (processing, Viewer, Editor).
- Loading: Skeleton for the list and detail; buttons show a pending label and stay disabled.
- Error: Alert with a message and a retry action.
- Empty: EmptyState with a title, a line of help and an optional action.

**Component inventory and API**:

| Component       | File                                                  | Variants and props                                                                             | Used by                              |
| --------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------ |
| Button          | `src/shared/ui/button.tsx`                            | `default`, `secondary`, `outline`, `ghost`, `destructive`; sizes `sm`, `default`, `lg`, `icon` | shell, list, detail, scenario panel  |
| Input           | `src/shared/ui/input.tsx`                             | native input props                                                                             | search, title                        |
| Label           | `src/shared/ui/label.tsx`                             | native label props                                                                             | all form controls                    |
| NativeSelect    | `src/shared/ui/native-select.tsx`                     | native select props; keeps the native element                                                  | workspace, role, filters, visibility |
| Checkbox        | `src/shared/ui/checkbox.tsx`                          | Radix checkbox props                                                                           | scenario panel                       |
| Badge           | `src/shared/ui/badge.tsx`                             | `neutral`, `success`, `warning`, `danger`, `info`, `outline`                                   | status, visibility, processing       |
| Card            | `src/shared/ui/card.tsx`                              | `Card`, `CardHeader`, `CardTitle`, `CardContent`, `CardFooter`                                 | panels                               |
| Alert           | `src/shared/ui/alert.tsx`                             | `default`, `warning`, `destructive`                                                            | error, processing, unknown           |
| Skeleton        | `src/shared/ui/skeleton.tsx`                          | `className`                                                                                    | list and detail loading              |
| EmptyState      | `src/shared/ui/empty-state.tsx`                       | `title`, `description?`, `action?`                                                             | list and detail empty                |
| StatusBadge     | `src/features/content/components/StatusBadge.tsx`     | `kind: "publication" \| "processing"`, `value`                                                 | list, detail                         |
| VisibilityBadge | `src/features/content/components/VisibilityBadge.tsx` | `value: "PUBLIC" \| "PRIVATE"`                                                                 | list, detail                         |
| AppShell        | `src/app/components/AppShell.tsx`                     | `header`, `children`                                                                           | app                                  |

The shadcn Select is not installed. The core set included it, but the select answer keeps native selects, so `NativeSelect` replaces it. This is a deliberate deviation, recorded in Consequences.

**Badge mapping**:

- Publication: `DRAFT` neutral, `PUBLISHED` success, `ARCHIVED` outline.
- Visibility: `PUBLIC` info, `PRIVATE` neutral.
- Processing: `READY` success, `PROCESSING` warning, `FAILED` danger.
- Unknown outcome: warning.

**Layout and responsive rules**:

- Phone (below 768px): one column. Workspace and role controls, scenario panel, list and detail stack in that order.
- Medium and up (768px and up): two columns. List on the left, detail on the right. Workspace and role controls and the scenario panel sit above the grid, full width.
- A 16px side gutter on phone and a centered max width of 72rem on desktop.
- No horizontal scroll at 320px, 768px or 1280px.
- The detail column shows the EmptyState ("Select an item from the list.") when no item is selected.

**Folder structure**:

```
src/
  app/
    App.tsx
    App.test.tsx
    components/
      AppShell.tsx
    providers/
      ScenarioProvider.tsx
  features/
    workspaces/
      api/operations.ts
      components/WorkspaceSwitcher.tsx
      hooks/useWorkspaces.ts
      types.ts
      index.ts
    content/
      api/operations.ts
      components/
        ContentList.tsx
        ContentFilters.tsx
        ContentDetail.tsx
        ContentForm.tsx
        StatusBadge.tsx
        VisibilityBadge.tsx
      hooks/
        useContentList.ts
        useContentDetail.ts
        useContentMutations.ts
      types.ts
      index.ts
    permissions/
      api/operations.ts
      components/RoleSwitcher.tsx
      hooks/usePermissions.ts
      types.ts
      index.ts
    scenarios/
      components/ScenarioPanel.tsx
      index.ts
  shared/
    ui/            # shadcn components (kebab-case), native-select.tsx, empty-state.tsx
    lib/utils.ts   # cn helper
    graphql/
      client.ts
      mockLink.ts
      mockLink.test.ts
      seed.ts
    scenario/
      store.ts
      store.test.ts
    test/
      setup.ts
  main.tsx
  index.css
```

**Naming rules**:

- shadcn files in `src/shared/ui` use `kebab-case`, as generated.
- Feature components use `PascalCase`.
- Hooks use `camelCase`.
- Other modules use `camelCase`.
- Tests sit next to the code they cover, with the same base name.

**Feature boundaries**:

- A feature imports from `src/shared/*` and its own files.
- A cross feature import goes through the other feature's `index.ts`.
- `src/shared/*` never imports from `src/features/*`.
- The app shell composes the features and passes props between them.

**Value sourcing** (every value each action produces, computes, or displays names where it comes from):

| Action                    | Value produced / displayed       | Source                                                                |
| ------------------------- | -------------------------------- | --------------------------------------------------------------------- |
| Render any control        | color, spacing, radius, type     | CSS variables in `src/index.css`, mapped from the existing tokens     |
| Render a status badge     | semantic variant                 | `StatusBadge` mapping from `publicationStatus` and `processingStatus` |
| Render a visibility badge | semantic variant                 | `VisibilityBadge` mapping from `visibility`                           |
| Show focus                | ring color, width and offset     | `--ring` token and the `focus-ring` utility                           |
| Show list loading         | skeleton row count and shape     | a fixed 3 rows, or the last known list length                         |
| Show detail loading       | skeleton block shape             | a fixed detail shape                                                  |
| Show empty list           | title and help text              | `ContentList` props                                                   |
| Show empty detail         | title and help text              | `ContentDetail` props                                                 |
| Show an error             | message and retry action         | the query error and its `refetch` function                            |
| Switch workspace          | selected workspace id            | `WorkspaceSwitcher` value                                             |
| Change role               | selected role                    | `RoleSwitcher` value                                                  |
| Filter content            | filter values                    | `ContentFilters` state                                                |
| Show pending publish      | pending label and disabled state | the mutation's `loading` flag                                         |
| Show unknown outcome      | warning alert and check action   | `useContentMutations` unknown state                                   |

**Key invariants**:

- One styling system: no plain CSS class names for layout or color outside `src/index.css` and the shared UI components.
- Tokens only: no hard coded hex values in components; use the CSS variables or the Tailwind theme utilities.
- Focus visible: every interactive control shows the 3px ring with a 2px offset on keyboard focus.
- Feature boundaries: a feature imports from `src/shared/*` and its own files; cross feature imports go through the other feature's `index.ts`; `src/shared/*` never imports from `src/features/*`.
- The app stays runnable after every build step.
- Native selects stay native for workspace, role and filters.
- Dark mode follows the system preference; no toggle.
- The existing permission driven disabled states stay: Viewer read only, Editor cannot publish, processing items cannot publish.

**Security model**:
Not applicable. This feature adds no data, no auth and no new network surface. The UI must keep the existing permission driven disabled states and must not present an unconfirmed mutation as final. No compliance scope applies.

**Configuration required**:

- `components.json`: shadcn config with `style: "new-york"`, `tailwind.css: "src/index.css"`, `baseColor: "neutral"`, `cssVariables: true`, and aliases `components: "@/shared/ui"`, `ui: "@/shared/ui"`, `utils: "@/shared/lib/utils"`, `lib: "@/shared/lib"`, `hooks: "@/shared/hooks"`.
- `tsconfig.app.json`: `baseUrl: "."` and `paths: { "@/*": ["./src/*"] }`.
- `vite.config.ts`: `resolve.alias` for `@` to `./src`, and the `tailwindcss()` plugin.
- `.prettierrc.json`: add `prettier-plugin-tailwindcss` to `plugins`.
- `index.html`: a small inline script that adds the `dark` class when the system prefers dark, and updates it on change.
- No new environment variables or secrets.

**Critical test scenarios** (each maps to an acceptance criterion in `## Requirements`):

- Happy path: the app renders with the new theme and the shared controls, and the existing list, detail and publish flows still work, verifies **AC-1**, **AC-2**, **AC-9**.
- Focus: tab through the workspace, role, search, filters and buttons; each shows the 3px ring with a 2px offset, verifies **AC-4**.
- Responsive: at 320px, 768px and 1280px, the layout has no horizontal scroll and no overlap; the two column layout appears at 768px and up, verifies **AC-5**.
- Badges: a published, public, ready item shows success, info and success badges; a processing item shows a warning badge; a failed item shows a danger badge, verifies **AC-6**.
- Loading, empty and error: the list shows skeletons while loading, the EmptyState when no items match, and an Alert with retry on error, verifies **AC-7**.
- Folder boundaries: a feature does not import another feature's internals; the build passes with the `@/` alias, verifies **AC-8**.
- Dark mode: with the system in dark mode, the app uses the dark palette and the focus ring stays visible, verifies **AC-3**, **AC-4**.
- Formatting: `npm run format:check` passes with sorted classes, verifies **AC-10**.

## Build plan

Ordered for the Skateboard approach: the thinnest usable whole first (Tailwind, shadcn and the theme applied to a running app), then the folder move, then each slice, with the app runnable after every step.

1. Install Tailwind CSS v4 and `@tailwindcss/vite`; add the plugin and the `@` alias to `vite.config.ts`; add `baseUrl` and `paths` to `tsconfig.app.json`; replace `src/index.css` with the Tailwind import, the `@theme inline` mapping, the light and dark token values, and the `focus-ring` utility; delete `src/styles/tokens.css`; add the dark class script to `index.html`. Satisfies **AC-1**, **AC-3**.
2. Initialize shadcn with `npx shadcn@latest init`, set `components.json` to the `@/shared/ui` and `@/shared/lib/utils` aliases, and add the core components: Button, Input, Label, Checkbox, Badge, Card, Alert, Skeleton. Add `NativeSelect` and `EmptyState` in `src/shared/ui`. Satisfies **AC-2**.
3. Create the `src/app`, `src/features` and `src/shared` skeleton; move the existing files into their slices; update imports to `@/`; move the test setup to `src/shared/test/setup.ts` and update `vite.config.ts`; keep the app and tests green. Satisfies **AC-8**, **AC-9**.
4. Add the semantic Badge variants and the `StatusBadge` and `VisibilityBadge` mappings; add the Alert warning variant; add the `focus-ring` utility to every shared control. Satisfies **AC-4**, **AC-6**.
5. Build the `AppShell` with the header and the two column grid; migrate the workspace and role controls to `NativeSelect`, `Label` and `Button`; keep the permission driven disabled states. Satisfies **AC-4**, **AC-5**.
6. Migrate the content list and filters to `Card`, `Input`, `NativeSelect`, `Label` and `Button`; add the Skeleton loading state, the EmptyState and the Alert error state with retry. Satisfies **AC-5**, **AC-6**, **AC-7**.
7. Migrate the content detail, the edit form and the publish and unpublish controls to `Card`, `Input`, `NativeSelect`, `Label`, `Button` and `Alert`; keep the unknown outcome and processing states. Satisfies **AC-4**, **AC-6**, **AC-7**.
8. Migrate the scenario panel to `Card`, `Checkbox` and `Label`. Satisfies **AC-4**, **AC-6**.
9. Add `prettier-plugin-tailwindcss` to `.prettierrc.json` and run `npm run format`. Satisfies **AC-10**.
10. Update the tests only where the DOM changed; run `npm run test`, `npm run build` and `npm run format:check`. Satisfies **AC-9**, **AC-10**.

## Migration plan

**Strategy**: feature by feature, app stays runnable.

**Phases**:

1. Tooling and theme.
2. Folder skeleton and file moves.
3. Shared controls.
4. Shell and workspace and role controls.
5. Content list and filters.
6. Content detail and mutations.
7. Scenario panel.
8. Formatting and tests.

**Rollback**: each phase is a separate commit; revert the phase commit if the app or tests break. The old token values are recorded in this spec, so the theme can be restored.

**Risks**: the folder move breaks imports; the shadcn CLI writes to the wrong path; the dark class script runs before the app; the native select styling diverges from shadcn; the migration runs out of time. Mitigation: run the build and tests after each phase, keep the component set small, and stop after the shell and shared controls if time runs short.

## Consequences

**Positive**:

- One styling system and one token source.
- Accessible primitives from Radix, with a strong focus ring.
- Feature folders make the architecture easy to explain and change.
- Faster UI work for features 4 to 7.
- The purple brand and the system dark mode are preserved.

**Negative / tradeoffs**:

- New dependencies: Tailwind, shadcn, Radix, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `tw-animate-css`, and the Prettier plugin.
- The migration touches every UI file, so the diff is large.
- shadcn copies code into the repo, so the project owns it.
- Native selects are styled by hand, so they are not shadcn components.
- Tailwind v4 is newer, so some online examples are v3 and need translation.
- Class heavy markup can be harder to read than the old semantic classes.

**Neutral**:

- No runtime CSS in JS.
- No Storybook, no form library, no toast library, no router.
- The existing tests mostly survive because selects stay native.
- `src/styles/tokens.css` is removed; its values move into `src/index.css`.
- The shadcn Select is not installed; `NativeSelect` covers the current controls.

## Follow-up

- [ ] Capture the Tailwind, shadcn and feature folder conventions in root `AGENTS.md`; the file is missing today.
- [ ] Consider installing a Tailwind or shadcn community skill for conventions.
- [ ] Update spec 0001's styling and folder layout rows to point at this spec.
- [ ] Decide whether to add a light and dark toggle later; out of scope now.
- [ ] Add shadcn Select when a richer select is needed.
- [ ] Revisit the 10 minute scope budget for feature 3; the migration is larger.

## Rationale

Reasoning and options: see [rationale.md](rationale.md).
