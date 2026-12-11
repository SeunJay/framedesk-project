# 0001. Stack and architecture for FrameDesk

**Date**: 2026-12-11
**Status**: Accepted

## Summary

You build FrameDesk as a single page React app (a web app with one screen flow and a detail view) in TypeScript (JavaScript with type checks). You use Apollo Client (a GraphQL client that caches server data) in front of a mock GraphQL service you write yourself in the browser. You keep the mock deterministic (fixed seed data, same replies every run) and controllable from the page, so a reviewer can trigger slow replies, a permission drop, a timeout and a still processing video live. You test with Vitest plus Testing Library.

## Decision

**Chosen option**: Option 1: Vite plus React plus Apollo Client plus custom mock link

You scaffold a Vite React TypeScript app at the repo root, run every GraphQL operation through Apollo Client, and serve all data from an in browser mock link with fixed seed data. Local UI state (selected workspace, search text, filters, open item, form drafts, pending and unknown flags) stays in React state. Server state (workspaces, permissions, content) stays in the Apollo cache. You never treat frontend permission checks as authorisation: the mock server checks role and processing state on every mutation and returns typed errors.

**Implementation skills**: none recorded yet. `/audit` after scaffold may capture React and testing conventions.

## Proposed stack

| Layer           | Choice                                                                    | Reason                                                                        |
| --------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Language        | TypeScript with strict mode on                                            | Catches shape errors in schema, mock data and components early                |
| Framework       | Vite plus React (single page app)                                         | Fast scaffold, fast dev server, trivial static deploy                         |
| GraphQL client  | Apollo Client 4                                                           | Standard cache, query and mutation patterns reviewers can follow              |
| GraphQL mock    | Custom Apollo Link plus in memory seed store                              | One place for delays, errors, timeouts, role checks and scenario switches     |
| Styling         | Plain CSS with custom properties (CSS variables for color, spacing, type) | No plugin or config risk, full control of focus and responsive behaviour      |
| Routing         | No router library; state driven detail view                               | List to detail is one flow; a router adds setup with no requirement behind it |
| Tests           | Vitest plus Testing Library plus user event                               | Fast unit tests for cache, permission and timeout behaviour                   |
| Hosting         | Static build preview if time allows                                       | Zero config deploy, optional per scope deferred list                          |
| Lint and format | ESLint plus Prettier defaults from the scaffold                           | Zero debate defaults, keeps the diff clean                                    |

## Cross cutting contracts (derived from this stack)

**Workspace isolation.** Every content query and mutation carries workspaceId as a variable. Apollo cache keys include variables, so lists for two workspaces never share an entry. On workspace switch you clear the visible list and the open item at once, then fetch. A late reply for the old workspace lands in its own cache entry and is never rendered under the new workspace. You also guard rendering: the list component only renders data whose query variables match the currently selected workspace.

**Permissions.** A GetPermissions query (workspaceId) returns role plus capability flags (canView, canEdit, canPublish, canUnpublish). The role switcher changes the mock server role, evicts the permissions query and refetches, so controls update with no page reload. The mock server rechecks role on each mutation and returns a FORBIDDEN GraphQL error (an error in the GraphQL errors array with a code in extensions). The client shows that error, restores controls from fresh permissions, and never assumes success.

**Uncertain mutation outcome.** Publish and unpublish send an idempotencyKey (a client generated key so a retry cannot apply twice). No optimistic final status. On success the client updates cache from the mutation result and refetches the detail. On a network timeout error the item enters an unknown outcome state (shown as outcome unknown, with a Check status action). Check status refetches the item from the server and shows the confirmed truth. The client never blindly repeats the mutation; a manual retry reuses the same idempotencyKey.

**Processing guard.** Items carry processingStatus (READY, PROCESSING, FAILED). Publish controls are disabled with a reason while PROCESSING. The mock server also rejects publish for PROCESSING items with a VALIDATION error, so the rule holds even if the client guard is bypassed.

**Error and partial data policy.** Queries use errorPolicy all (return data and errors together) where a partial reply is worth showing, with a visible notice. Mutations surface errors in a dismissible alert region and keep the last confirmed status on screen.

**Scenario controls.** A ScenarioProvider (React context holding switches) feeds the mock link: slowListMs, timeoutNextMutation, dropRoleOnNextPublish, forceProcessing. The reviewer panel toggles these live. Defaults are all off, so a fresh load is the happy path.

**Value sourcing**

| Action                  | Value produced                             | Source                                                              |
| ----------------------- | ------------------------------------------ | ------------------------------------------------------------------- |
| List content            | items for the selected workspace           | GetWorkspaceContent(workspaceId, filters) from the mock seed store  |
| Show capabilities       | canView, canEdit, canPublish, canUnpublish | GetPermissions(workspaceId) from the mock server role               |
| Publish                 | confirmed publicationStatus                | Publish mutation result, then refetched detail                      |
| Timeout recovery        | confirmed publicationStatus                | Refetched detail after the unknown state, never the failed mutation |
| Processing block reason | PROCESSING status text                     | Content item processingStatus from the server                       |

## Consequences

**Positive**:

- One typed mock module makes every failure case reproducible by a switch flip
- Cache keyed by workspaceId makes isolation provable in tests and in the review
- Static build demos anywhere with no backend to start

**Negative / tradeoffs**:

- The custom mock link is code you maintain; keep it small (seed store, resolvers, delay and error helpers only)
- No real network layer, so transport errors are simulated shapes, not real HTTP behaviour
- Apollo cache patterns must be explained live; refetchQueries after mutations costs extra mock calls but buys obvious consistency

**Neutral**:

- No router means URL deep links to an item are out of scope for this timebox
- Plain CSS means no component library; shared controls are hand built in feature 3

## Follow-up

- [ ] `/audit` after scaffold to capture conventions and tooling into root `AGENTS.md`
- [ ] Feature 2 spec pins the GraphQL schema fields, error codes and seed data counts
