# Scope: FrameDesk

FrameDesk is a content management app for media teams. It lets people browse, edit and publish content across two independent workspaces, with roles that control what each person can do.

**Build approach:** Skateboard (thinnest usable whole first, then grow it release by release, with a shippable app at every step).
**Workflow:** Beta (check on the real app, then automated tests), trimmed to one test pass in feature 8 so the plan fits the timebox.

_These are recommendations to keep your build orderly, not requirements. Skip anything that does not fit: if you already know how to build a feature, use `/develop` and skip `/architect`. You decide when a feature is `done`._

Time budgets below add up to about 175 minutes. That leaves a small buffer inside 3 hours for a smoke check and small fixes. Each budget is a guide for you, not a promise.

## At a glance

| #   | Feature                                           | Phase      | Status      |
| --- | ------------------------------------------------- | ---------- | ----------- |
| 1   | Stack and architecture                            | Foundation | done        |
| 2   | GraphQL schema and mock service                   | Foundation | in-progress |
| 3   | Design system and UI foundation                   | Foundation | done        |
| 4   | Workspace switch, content list, search and filter | Release 1  | in-progress |
| 5   | Content detail, edit and publish flow             | Release 1  | planned     |
| 6 | Permissions and live role switching | Release 2 | in-progress |
| 7   | Failure scenario controls                         | Release 2  | planned     |
| 8   | Tests for the critical failures                   | Release 3  | in-progress     |
| 9   | README and architecture notes                     | Release 3  | done     |

## Foundations

### 1. Stack and architecture · done

Pick the framework, the GraphQL client, the styling approach, the test runner and the folder layout, then scaffold a runnable app (about 10 minutes).
**Done when:** a spec records the picks and the reasons, and the empty app runs locally and passes its build.

- [x] Decide the stack (spec): `/architect stack and architecture`
- [x] Scaffold from the decision: `/develop stack and architecture`
  - [x] Vite React TypeScript app boots via `npm run dev`
  - [x] Apollo Client wired to the mock link stub
  - [x] Vitest plus Testing Library run one smoke test
- [x] Verify it: `/check verify stack and architecture`
- [x] Test it: `/test stack and architecture`
      Spec 0001 (docs/specs/0001-stack-architecture/index.md) · code in src/, vite.config.ts, package.json

### 2. GraphQL schema and mock service · in-progress

Define the schema for workspaces, permissions, the content list, content detail and the three mutations, with fixed seed data for two workspaces (about 25 minutes).
**Done when:** each query and mutation returns known data, and the mock can return slow replies, partial failures, permission refusals and a timeout on request.

- [x] Design it (spec): `/architect graphql schema and mock service`
- [x] Build it: `/develop graphql schema and mock service`
  - [x] Seed cover and contract pin. Covers AC-1, AC-2, AC-10
  - [x] Mutation guards, safe repeats and error codes. Covers AC-5, AC-6, AC-7
  - [x] Timeout that lands, plus role and processing switches. Covers AC-8, AC-9
  - [x] Mock tests for seed, guards, timeout truth and safe repeats. Covers AC-2, AC-6, AC-7, AC-8
- [ ] Verify it: `/check verify graphql schema and mock service`
- [x] Test it: `/test graphql schema and mock service`
      Spec 0003 (docs/specs/0003-graphql-schema-mock-service/index.md) · code in src/shared/graphql/seed.ts, src/shared/graphql/mockLink.ts, src/shared/graphql/mockLink.test.ts

### 3. Design system and UI foundation · done

Set type size, spacing, color and a clear focus ring, plus a small set of shared controls: status and visibility badges, buttons, inputs, and empty and error panels (about 10 minutes).
**Done when:** the shared controls show keyboard focus clearly and stay readable at phone and desktop widths with no overlap.

- [x] Design it (spec): `/architect design system and UI foundation`
- [x] Build it: `/develop design system and UI foundation`
  - [x] Tooling and theme: Tailwind v4, the `@` alias, the token mapping and the dark class script (AC-1, AC-3)
  - [x] shadcn and shared controls: core components, `NativeSelect`, `EmptyState`, semantic badges and the focus ring (AC-2, AC-4, AC-6)
  - [x] Feature folders: move the existing files into `app`, `features` and `shared`, with `@/` imports (AC-8, AC-9)
  - [x] Migrate the shell, list, detail and scenario panel to the shared controls and the two column layout (AC-5, AC-7)
  - [x] Formatting and tests: Prettier Tailwind plugin, test updates, build and format check (AC-9, AC-10)
- [ ] Verify it: `/check verify design system and UI foundation`
- [x] Test it: `/test design system and UI foundation`
      Spec [0002](../specs/0002-design-system-ui-foundation/index.md) · code in src/

## Release 1: smallest usable whole

### 4. Workspace switch, content list, search and filter

Let a person pick a workspace, browse its content, and narrow the list by words, type, publication status, visibility and processing status (about 30 minutes).
**Done when:** switching workspace clears the old list at once, search and filters update the list, and loading, empty and error states each show a clear message with a way to retry.

- [x] Build it: `/develop workspace switch and content list`
- [x] Workspace switch clears the old list, the open item, and the filters at once. Covers scope Done when.
- [x] Search and Type, Publication status, Visibility, and Processing status filters narrow the list in the page, per spec 0003 AC-10.
- [x] Loading, empty, and error states show a clear message with Retry or Clear filters. Covers scope Done when.
- [x] Slow replies never flash a stale list or a wrong empty message, and the server watermark guard stays in place.
- [x] Tests for switch, search, each filter, clear action, and viewer listing.
      Spec 0003 (docs/specs/0003-graphql-schema-mock-service/index.md) governs the list contract · code in src/app/App.tsx, src/features/workspaces/components/WorkspaceSwitcher.tsx, src/features/content/hooks/useContentList.ts, src/features/content/components/ContentList.tsx, src/app/App.workspace-switch.test.tsx

### 5. Content detail, edit and publish flow · in-progress

Open one item, change its title and visibility, and publish or unpublish it from the detail view (about 35 minutes).
**Done when:** saving updates the list and detail views together, publish and unpublish show a pending state, success confirms the new status, failure leaves the old status shown with a plain error and a retry path, and the app never shows a final status the server has not confirmed.

- [x] Build it: `/develop content detail edit and publish flow`
- [x] Open one item in detail with publication, processing and visibility badges, loading, error with Retry, and empty selection states. Covers scope Done when.
- [x] Edit title and visibility, save updates list and detail together, blank title refused with Retry save. Covers scope Done when.
- [x] Publish and unpublish show pending state, success confirms server status, failure keeps old status with plain error and retry path. Covers scope Done when.
- [x] Timeout keeps last confirmed status with outcome unknown and Check status, never a final status the server has not confirmed. Covers scope Done when.
- [x] Tests for save sync, blank title, unpublish, refused publish, and timeout check. Covers scope Done when.
Spec 0003 (docs/specs/0003-graphql-schema-mock-service/index.md) governs the mutation contract · code in src/app/App.tsx, src/features/content/components/ContentDetail.tsx, src/features/content/components/ContentForm.tsx, src/features/content/hooks/useContentDetail.ts, src/features/content/hooks/useContentMutations.ts, src/app/App.content-detail.test.tsx

## Release 2: reliability under pressure

### 6. Permissions and live role switching · in-progress

Add a switcher for Owner, Editor and Viewer, and gate the edit and publish controls by the permissions the server reports for the current workspace (about 20 minutes).
**Done when:** changing role updates the controls at once with no page reload, Viewer sees read only views, Editor can edit but cannot publish, and a server refusal after a click shows a clear message and restores the correct controls.

- [x] Build it: `/develop permissions and live role switching`
- [x] Live Owner, Editor and Viewer switcher updates detail controls at once with no reload. Covers scope Done when.
- [x] Viewer sees read only detail and can still browse the list. Covers scope Done when.
- [x] Editor can edit and save but cannot publish or unpublish. Covers scope Done when.
- [x] Server refusal after a click shows a clear message and restores correct controls. Covers scope Done when.
- [x] Tests for live switching while detail is open and for refusal recovery. Covers scope Done when.
Spec 0003 (docs/specs/0003-graphql-schema-mock-service/index.md) governs the permission contract · code in src/app/App.tsx, src/features/permissions/components/RoleSwitcher.tsx, src/features/permissions/hooks/usePermissions.ts, src/features/content/components/ContentDetail.tsx, src/app/App.permissions.test.tsx

### 7. Failure scenario controls

Add a small on page panel that lets a reviewer turn on slow replies, a dropped permission, a mutation timeout and a still processing video (about 15 minutes).
**Done when:** each case can be turned on and off during the review, a late reply from the old workspace never appears in the new workspace, a still processing item cannot be sent to publish and shows why, and a timeout leaves the item marked outcome unknown with a check action instead of a blind retry.

- [x] Build it: `/develop failure scenario controls`
- [x] Four toggles on page (slow replies, dropped permission, mutation timeout, still processing video), each on and off live with a Turn all off button. Covers scope Done when.
- [x] Slow replies never leak the old workspace list into the new one. Covers scope Done when.
- [x] Still processing item shows why and cannot be sent to publish. Covers scope Done when.
- [x] Timeout keeps outcome unknown with a Check status action, never a blind retry. Covers scope Done when.
- [x] Tests for all off defaults, live processing block, slow switch isolation, dropped role refusal, and timeout check. Covers scope Done when.
Spec 0003 (docs/specs/0003-graphql-schema-mock-service/index.md) governs the scenario behaviour · code in src/features/scenarios/components/ScenarioPanel.tsx, src/app/App.tsx, src/app/App.failure-scenarios.test.tsx

## Release 3: proof and handoff

### 8. Tests for the critical failures

Add automated tests that prove the behaviours a reviewer cares most about, and nothing much beyond them (about 20 minutes).
**Done when:** tests pass for a stale workspace reply being ignored, a permission drop disabling publish and handling a refusal, and a timeout outcome staying unknown until a refetch confirms the truth.

- [x] Build it: `/develop tests for the critical failures`
- [x] Stale workspace reply ignored: slow replies on, switch workspace, old list cleared at once and never leaks back. Covers scope Done when.
- [x] Permission drop disables publish and handles the refusal: dropped role refusal, role refreshed to Viewer, controls restored, Owner can publish again. Covers scope Done when.
- [x] Timeout outcome stays unknown until a refetch confirms: publish and unpublish both, Check status reveals the server truth. Covers scope Done when.
- [x] Guards beat the timeout: a processing publish is blocked up front and a dropped role wins, with the timeout switch left armed. Covers scope Done when.
Spec 0003 (docs/specs/0003-graphql-schema-mock-service/index.md) governs the failure behaviour · code in src/app/App.failure-scenarios.test.tsx, src/app/App.permissions.test.tsx, src/app/App.workspace-switch.test.tsx

### 9. README and architecture notes

Write the handoff a reviewer needs: how to run the app and tests, how each failure case is reproduced, and the main choices with their trade offs (about 10 minutes).
**Done when:** a fresh reader can install, run, test and demo all four cases from the README alone, and the notes disclose AI assisted development and name anything left undone.

- [x] Build it: `/develop readme and architecture notes`
- [x] README covers install, run, test commands and a plain tour of workspaces, search, filters, detail editing, publish and unpublish, and live role switching. Covers scope Done when.
- [x] Step by step demos for all four failure cases: slow replies, dropped permission, timeout with outcome unknown, and still processing video. Covers scope Done when.
- [x] Architecture notes record the stack, folder map, state ownership, GraphQL operations, mock service truths, failure handling, trade offs, AI assistance disclosure, and what is left undone. Covers scope Done when.
      Code in README.md, docs/architecture.md

## Deferred

Out of scope for this timebox, kept here so the plan stays honest.

- **Deployed preview**: share a public link if time allows at the end
- **Bulk actions**: publish or edit many items at once
- **File upload**: add real media files instead of seed thumbnails
- **Live updates**: push processing changes without a manual refresh

## Legend

**The decision box.** Every feature carries exactly one, the sub task whose label ends with `(spec)`. Its wording varies (`Design it (spec)` normally, `Decide the stack (spec)` on Stack and architecture), so skills locate it by that `(spec)` suffix, never by an exact label. Every other box is an execution box and `/architect` never ticks one.

**Feature lifecycle**: the scope updates as a feature moves; each row is what it shows and who sets it:

| State                        | Set by                                                                                 | The feature shows                                                                                                                                                                                                                      |
| ---------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `planned` · needs a decision | `/scope`                                                                               | one box: `Design it (spec): /architect <feature>`                                                                                                                                                                                      |
| `in-progress` (designed)     | **`/architect` at spec capture**                                                       | `Design it` ticked; spec linked; `Build it: /develop <feature>` plus 2 to 5 milestones; the tier closing boxes (`Verify it` Alpha and up, `Test it` Beta and up, `Review it` and `Document it` at GA); any surfaced follow up enrolled |
| `in-progress` (building)     | `/develop`                                                                             | milestone sub boxes tick one by one; code pointer filled                                                                                                                                                                               |
| `in-progress` (verified)     | `/check verify`                                                                        | `Build it` plus milestones ticked; `Verify it` ticked                                                                                                                                                                                  |
| `done`                       | **you, when you decide it is** (any skill sets it when you say so); `/sync` reconciles | boxes you ran ticked, skipped ones marked skipped; the tier last stage is the suggested point to call it done; `/sync` captures conventions                                                                                            |

- **Next step** = the first unticked box (always a command or a tracked milestone).
- **needs a decision** = run `/architect` first; otherwise straight to `/develop` (or `/audit` for standards and tooling). The tag drops once the spec is captured.
- **Atomic build tasks live in the spec** (`## Build plan`), not here: the scope carries only the milestone rollup.
- **Status** `planned` to `in-progress` to `done`, plus `existing` (pre workflow) and `dropped` (scoped out, kept for history).
- **Approach tag** beside a heading (e.g. `· Facade`) overrides the project default for that feature; no tag = inherits it.
- **Workflow tier tag** beside a heading (e.g. `· GA`, `· Prototype`) sets that one feature rigor above or below the project default; no tag inherits the default.
- **Workflow** (header line) is the project default, what runs after `/develop`: **Prototype** = nothing (trust the build self check); **Alpha** = `/check verify`; **Beta** = `/check verify` then `/test`; **GA** = adds a fresh model `/check review` then `/document`. A feature built on an unratified decision (an `Assumed` spec) stays flagged, but that never blocks `done`.
- **Pointer line** (`spec <n> · code in <path>`): the spec link added by `/architect`, the code path by `/develop`.
