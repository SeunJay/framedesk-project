# FrameDesk architecture notes

These notes explain how FrameDesk fits together, which choices were made, and what those choices cost. They are written for a reviewer who wants to run the app, demo the failure cases, and judge the trade offs. For run steps and demo steps, use the [README](../README.md). For the full decision records, see [spec 0001](specs/0001-stack-architecture/index.md), [spec 0002](specs/0002-design-system-ui-foundation/index.md) and [spec 0003](specs/0003-graphql-schema-mock-service/index.md).

## The short version

FrameDesk is a single page React app in TypeScript. React renders the screens. Apollo Client holds server state in its cache and sends every GraphQL operation through a custom mock link that runs in the browser. That mock link serves fixed seed data, enforces role and processing rules on mutations, and can inject slow replies, a dropped role, a lost reply after a timeout, and a forced processing state. A small scenario store lets the on page panel control those cases live.

The flow for almost every action is the same:

```text
Component -> feature hook -> Apollo operation -> mock link -> in memory store -> reply -> Apollo cache -> component
```

## Stack

| Layer           | Choice                                                          | Why                                                                             |
| --------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Language        | TypeScript in strict mode                                       | Catches shape errors in operations, mock data and components early              |
| App framework   | React 19 with Vite 8                                            | Fast local server and build, and a plain single page app fits the review goal   |
| Server state    | Apollo Client 4                                                 | One cache for workspaces, permissions and content, with typed operations        |
| Mock service    | Custom Apollo link in `src/shared/graphql/mockLink.ts`          | Full control over reply timing, error codes and what happens before a timeout   |
| Styling         | Tailwind CSS 4 with shadcn style primitives in `src/shared/ui/` | Small shared controls, semantic badges, and a visible focus ring from one place |
| Icons           | Lucide                                                          | One consistent icon set                                                         |
| Tests           | Vitest with Testing Library and jsdom                           | Tests drive the real components through the real mock link                      |
| Lint and format | oxlint and Prettier                                             | Fast checks that match the build                                                |

## Folder map

```text
src/
  main.tsx                 App entry. Wraps the app in Apollo and scenario providers.
  index.css                Tailwind entry and theme tokens.
  app/
    App.tsx                Screen level wiring. Owns the selected item and workspace switch handling.
    components/            The app shell.
    providers/             Provider wiring for the scenario store.
  features/
    workspaces/            Workspace list query, hook, switcher component and types.
    permissions/           Permission query, role mutation, hook, switcher and types.
    content/               Content queries and mutations, hooks, list, filters, form, detail and badges.
    scenarios/             The failure scenario panel.
  shared/
    graphql/               Apollo client, mock link, seed data and shared GraphQL types.
    scenario/              Scenario store, its React provider and hook, and the scenario type.
    ui/                    Shared controls such as Button, Card, Input, Checkbox, Badge, Alert and Skeleton.
    lib/                   Small helpers, including the class name helper.
    test/                  Test setup.
```

Each feature folder keeps its own GraphQL operations in an `api/` folder, its data hooks in a `hooks/` folder, its components, and its types. Cross feature imports mostly go through the feature folder entry point. The `@/` alias points at `src/` in both the Vite config and the TypeScript config, so imports stay short.

## State: who owns what

Three kinds of state exist, and keeping them apart is the main design rule.

Server state lives in the Apollo cache. Workspaces, permissions and content items come from operations, and mutations refetch the list, the open item and permissions so every view shows the same confirmed data. There are no optimistic updates. A status only changes on screen after the server confirms it.

Local UI state lives in React. The selected item, search text and filters, form drafts, pending flags and the outcome unknown mark are plain React state in hooks and components. The content list hook also resets the filters when the workspace changes.

Scenario state lives outside Apollo, in a tiny store at `src/shared/scenario/store.ts`. The mock link reads the store when an operation arrives, and the scenario panel writes to it. A small React provider mirrors the store into hooks for the panel. This split means the panel can change how the service behaves without pretending the change is server data.

## GraphQL operations

Operations are typed with Apollo `TypedDocumentNode` values next to the feature that uses them.

| Operation             | Kind     | Input                                         | Notes                                                                  |
| --------------------- | -------- | --------------------------------------------- | ---------------------------------------------------------------------- |
| `GetWorkspaces`       | Query    | none                                          | Returns the two seed workspaces                                        |
| `GetPermissions`      | Query    | `workspaceId`                                 | Returns the role and the four capability flags for that workspace      |
| `SetRole`             | Mutation | `workspaceId`, `role`                         | Sets the simulated role for the workspace                              |
| `GetWorkspaceContent` | Query    | `workspaceId`                                 | Returns every item in the workspace. Filtering happens in the page     |
| `GetContentItem`      | Query    | `id`                                          | Returns one item, or a `NOT_FOUND` error                               |
| `UpdateContent`       | Mutation | `id`, optional `title`, optional `visibility` | Refused for Viewer, and for a blank title or a bad visibility value    |
| `PublishContent`      | Mutation | `id`, `idempotencyKey`                        | Owner only. Refused while processing. Safe to repeat with the same key |
| `UnpublishContent`    | Mutation | `id`, `idempotencyKey`                        | Owner only. Safe to repeat with the same key                           |

Errors carry a code in the GraphQL extensions. The codes in use are `FORBIDDEN` for role refusals, `VALIDATION` for blank titles, bad visibility values and publishing a processing item, and `NOT_FOUND` for a missing item. A timeout is different on purpose. It arrives as a network error with no data, which is how a real lost reply looks to the app.

Roles map to capabilities in one place in the mock link. Owner can view, edit, publish and unpublish. Editor can view and edit only. Viewer can view only.

## The mock service and its truths

The mock link keeps its own in memory store. It clones the seed items into a map, keeps one role per workspace, and remembers which idempotency keys have been applied. Nothing is persisted, so a reload restores the seed exactly.

Four behaviours matter for a reviewer:

Slow replies. When the slow scenario is on, the workspace content query waits about 2,500 ms before replying. Other operations reply at once.

Dropped role. When the drop scenario is on, the next publish request first sets the workspace role to Viewer, then runs the normal permission check and refuses. The toggle clears itself, so it fires once. The app then refetches permissions, so the controls match the new role with no reload.

Timeout after the change lands. When the timeout scenario is on, a publish or unpublish request applies the change, records the idempotency key, and then errors instead of replying. The change is real on the server and unknown to the app. That gap is the point of the case. The app marks the item as outcome unknown and offers Check status, which refetches the item and shows the confirmed truth.

Forced processing. When the processing scenario is on, videos report a processing status in replies. The stored item is untouched. The scenario is a view over the data, so turning it off restores the previous status at once. The publish path checks the effective status, so the server refuses a processing item even if a request gets through.

A repeat request with an idempotency key that already applied returns the current item without changing it again. The app creates one key per item and reuses it through retries, which keeps repeats safe.

## Failure handling in the app

A few invariants hold the failure cases together.

The app never shows a final status the server has not confirmed. After a timeout, the item keeps the mark Outcome unknown, its edit and publish controls stay off, and Check status is the only way forward. There is no blind retry button for that state.

A late reply from the old workspace never appears in the new one. Switching workspace clears the selected item, clears filters through the list hook, and asks for the new workspace permissions and list with a network only fetch. The list hook also filters every reply by the selected workspace id, so a slow earlier reply cannot leak items across workspaces while the new list loads.

Frontend permission checks are convenience only. Buttons turn off from the permissions the server reported, and the mock service checks the role again on every mutation. When a refusal comes back, the app shows a plain message, refetches permissions and the open item, and restores the controls to match.

Mutations refetch what they change. Save, publish and unpublish all refetch the open item and the workspace list, and publish also refetch permissions. That keeps the list and the detail view in step without optimistic guesses.

Loading, empty and error states are explicit in the list and detail views, each with a retry path or a clear filters action where that helps.

## UI notes

Shared controls live in `src/shared/ui/` and are used by every feature, so focus rings, button states and badge colours stay consistent. Content badges come in three semantic kinds: publication status, processing status and visibility. The shell uses a two column layout on wider screens and stacks on phone widths. The dark style follows the system preference through a small script in `index.html` that sets the dark class before the app loads, so there is no flash of the wrong theme.

## Testing shape

Tests sit beside the source. The mock link tests pin the seed data, the role and processing guards, safe repeats, and the timeout truth where the change lands but the reply is lost. The app tests mount the real app with a fresh client and drive it through Testing Library, covering workspace switching, search and each filter, detail editing, publish and unpublish, live role switching and refusal recovery, and the four failure scenarios. The setup file in `src/shared/test/setup.ts` wires the DOM matchers, and Vitest runs in jsdom with globals on.

## Trade offs

The custom mock link costs a hand written operation switch. A new operation name with no handler returns a clear `NOT_IMPLEMENTED` error, and the switch must grow with the schema. In return, timeout behaviour is exact. A generic mocking tool would struggle to show a change that lands while its reply is lost.

Filtering in the page keeps one query simple and fits eight seed items. A real service should filter and page on the server. The watermark filter by workspace id would still be worth keeping as a guard.

Refetching after mutations costs extra requests. The gain is that no screen ever shows a status the server did not confirm, which is the behaviour under review. Optimistic updates would fight that goal.

The simulated role switcher is not authentication. Anyone can pick Owner, because the point is to review permission behaviour, not to prove security. A production app would need real identity checks on the server, and the honest reading of this code is that frontend checks alone would not be enough.

In memory seed data means a reload resets the demo. That is a feature for reviewers and a limit for users. Nothing here persists, uploads files, pushes live updates, or deploys anywhere. Those items are listed as deferred in `docs/scope/scope.md`.

## Disclosure and what is left undone

This project was developed with AI assistance, directed and reviewed by a person. The specs under `docs/specs/` record the decisions and the reasons, and the scope tracks the build order. Treat the mock service as a simulation written for review, not as production code.

Left undone at the time of writing:

1. Several scope rows still carry open verification steps at the Beta workflow tier, where a feature stays in progress until a check on the real app and a test pass close it.
2. Deferred product items from the scope: a deployed preview link, bulk actions, real file upload, and live updates for processing changes.
3. No real backend, no real sign in, no persistence across reloads, and no server side filtering or paging.

## Where to look next

Start with `src/app/App.tsx` for the wiring, then `src/shared/graphql/mockLink.ts` for the service rules, then the hooks in `src/features/content/hooks/` for how the app reacts to timeouts and refusals. The specs under `docs/specs/` hold the longer reasoning.
