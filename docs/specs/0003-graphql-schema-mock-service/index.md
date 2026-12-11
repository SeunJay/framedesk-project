# 0003. GraphQL schema and mock service for FrameDesk

**Date**: 2026-12-11
**Status**: In Progress

## Summary

You keep your current GraphQL operations and TypeScript types as the single contract, and your custom mock link (the fake server inside the browser) stays the only service. You expand the seed data so each of your two workspaces shows every content type and status, and you fix the timeout case so the change lands on the server and only the reply is lost. Later features then build against a contract that is pinned down instead of implied by scaffold code.

## Requirements

**User stories**:

- As a developer on FrameDesk, I want one written GraphQL contract and one mock service so that every later screen builds against the same data behaviour.
- As a reviewer, I want the timeout case to land on the server and lose only the reply so that checking the status reveals a truth I did not see before.
- As a reviewer, I want each workspace to hold items covering every type and status so that search and filters always have visible effect.

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):

- **AC-1**: The operations file and the types file together are the schema contract. They pin the four queries (GetWorkspaces, GetPermissions, GetWorkspaceContent, GetContentItem), the role setting mutation (SetRole), and the three content mutations (UpdateContent, PublishContent, UnpublishContent), with the exact fields listed under Feature design. No schema description file and no code generation step is added.
- **AC-2**: The seed data holds the two existing workspaces with four content items each. Across each workspace the items cover all three types (VIDEO, IMAGE, ARTICLE), all three publication statuses (DRAFT, PUBLISHED, ARCHIVED), both visibility values (PUBLIC, PRIVATE) and all three processing statuses (READY, PROCESSING, FAILED).
- **AC-3**: Every list, detail and mutation result is scoped to its workspace. Listing one workspace never returns items from the other, and a detail request returns the item with its own workspaceId so the page can refuse to show it under a different workspace.
- **AC-4**: GetPermissions and SetRole report the capability mapping in one server side place: OWNER can view, edit, publish and unpublish; EDITOR can view and edit only; VIEWER can view only. An unknown workspaceId reports VIEWER capabilities and never OWNER.
- **AC-5**: The three mutations apply their happy path for an authorised caller. UpdateContent changes the supplied title and visibility. PublishContent moves a DRAFT item to PUBLISHED. UnpublishContent moves a PUBLISHED item to DRAFT. Each returns the full updated item.
- **AC-6**: The mock server enforces its guards on every mutation and returns GraphQL errors with the code in extensions.code. A viewer edit, a non owner publish and a non owner unpublish return FORBIDDEN. Publishing an item whose effective processing status is PROCESSING returns VALIDATION. An unknown item id returns NOT_FOUND on detail and on every mutation. A blank title or a visibility value outside PUBLIC and PRIVATE returns VALIDATION and leaves the item unchanged.
- **AC-7**: PublishContent and UnpublishContent take an idempotencyKey. A repeat call with a key that already applied returns the current item unchanged, with no second application and no fresh timestamp. A call with a new key applies subject to the same guards, and a call for an item already in the target status returns the item unchanged as a success.
- **AC-8**: When the timeout scenario switch is on, the next guarded publish or unpublish applies its change, records its idempotency key, clears the switch, and then fails with a network timeout error instead of a reply. A later GetContentItem shows the applied status. The update mutation is not timed out by this switch. Guards that refuse a call run first and do not consume the switch.
- **AC-9**: The scenario switches behave as one shot or level settings exactly as specified under Feature design. The slow list switch delays only GetWorkspaceContent by the configured milliseconds. The forced processing switch shows videos as PROCESSING on reads and blocks their publish, without changing the stored item. The dropped role switch downgrades the workspace role to VIEWER on the next publish attempt that reaches the role check, clears itself, and that publish then fails with FORBIDDEN.
- **AC-10**: Search text and the type, publication status, visibility and processing status filters run in the client over the workspace list. The list query itself takes workspaceId only, so its cache entry depends on the workspace alone.

## Decision

**Chosen option**: Option 1: Fix the existing mock link in place, operations as the contract

The gql operations in src/graphql/operations.ts plus the types in src/graphql/types.ts are the schema contract for this feature. The custom mock link in src/graphql/mockLink.ts remains the service, driven by the scenario store in src/graphql/types.ts. The seed data in src/graphql/seed.ts grows to the balanced cover in **AC-2**. The timeout case applies its change and loses only the reply, per **AC-8**. Search and list filters stay in the client, per **AC-10**.

**Implementation skills**: none recorded yet. The apollo-client skill is installed in this project and its conventions may inform the build. Capturing them into a project context file belongs to a later audit, not to this spec.

## Feature design

**Data model sketch**:

| Entity      | Fields                                                                                                                                                                                                                                  | Rules                                                                                                                                                                                                                                   |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Workspace   | id (ID, required), name (String, required)                                                                                                                                                                                              | Fixed seed rows only. Exactly two workspaces.                                                                                                                                                                                           |
| ContentItem | id (ID, required), workspaceId (ID, required), title (String, required), type (enum, required), publicationStatus (enum, required), visibility (enum, required), processingStatus (enum, required), updatedAt (ISO timestamp, required) | type is one of VIDEO, IMAGE, ARTICLE. publicationStatus is one of DRAFT, PUBLISHED, ARCHIVED. visibility is one of PUBLIC, PRIVATE. processingStatus is one of READY, PROCESSING, FAILED. workspaceId references exactly one Workspace. |
| Permissions | workspaceId (ID, required), role (enum, required), canView (Boolean, required), canEdit (Boolean, required), canPublish (Boolean, required), canUnpublish (Boolean, required)                                                           | role is one of OWNER, EDITOR, VIEWER. The four flags are derived from the role by the server side mapping in **AC-4**, never stored per item.                                                                                           |
| Scenario    | slowListMs (number, required), timeoutNextMutation (Boolean, required), dropRoleOnNextPublish (Boolean, required), forceProcessing (Boolean, required)                                                                                  | Holds live reviewer switches only. Defaults are 0 and false for every field, so a fresh load is the happy path. Never returned by any operation.                                                                                        |

Seed rows added by this feature keep the existing ids c1 to c6 and add c7 and c8 in the second workspace. The second workspace items are: Beta Launch Teaser (VIDEO, DRAFT, PUBLIC, READY) as c5, Product Shot Pack (IMAGE, PUBLISHED, PRIVATE, READY) as c6, Studio Tour Clip (VIDEO, ARCHIVED, PUBLIC, PROCESSING) as c7, and Launch Notes Draft (ARTICLE, DRAFT, PRIVATE, FAILED) as c8. The first workspace keeps c1 to c4 as scaffolded, except that c4 Interview Transcript (ARTICLE, ARCHIVED, PRIVATE) takes processingStatus FAILED so the first workspace also covers FAILED. Seed timestamps stay fixed strings. Only a successful mutation writes a fresh timestamp.

**State transitions**:

- publicationStatus: DRAFT to PUBLISHED by PublishContent. PUBLISHED to DRAFT by UnpublishContent. ARCHIVED is a resting state in seed data; no mutation moves an item into or out of ARCHIVED in this feature. PublishContent on an already PUBLISHED item and UnpublishContent on a DRAFT item return the item unchanged.
- processingStatus: seed states only. No operation changes the stored value. The forced processing scenario switch is a display and guard override for videos, never a stored transition.
- role: changed only by SetRole, or by the dropped role scenario switch during a publish attempt. Roles are held per workspace by the mock server.

**API surface**:

| Operation           | Kind     | Key inputs                                                                     | Key outputs                                                                  | Auth rule held by the server                                                     | Key errors                                                                                              |
| ------------------- | -------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| GetWorkspaces       | Query    | none                                                                           | workspaces, each with id and name                                            | none                                                                             | none defined                                                                                            |
| GetPermissions      | Query    | workspaceId (ID, required)                                                     | workspaceId, role, canView, canEdit, canPublish, canUnpublish                | none. Unknown workspaceId reports VIEWER.                                        | none defined                                                                                            |
| GetWorkspaceContent | Query    | workspaceId (ID, required)                                                     | content items for that workspace only, each with the full ContentItem fields | none                                                                             | none defined. Unknown workspaceId returns an empty list.                                                |
| GetContentItem      | Query    | id (ID, required)                                                              | the full ContentItem fields                                                  | none                                                                             | NOT_FOUND when the id is unknown                                                                        |
| SetRole             | Mutation | workspaceId (ID, required), role (Role, required)                              | the Permissions fields for the new role                                      | none. This is a demo stand in for an admin action.                               | none defined                                                                                            |
| UpdateContent       | Mutation | id (ID, required), title (String, optional), visibility (Visibility, optional) | the full updated ContentItem fields                                          | stored role for the item workspace must not be VIEWER                            | NOT_FOUND, FORBIDDEN, VALIDATION for a blank title or an invalid visibility                             |
| PublishContent      | Mutation | id (ID, required), idempotencyKey (String, required)                           | the full ContentItem fields with publicationStatus confirmed by the server   | stored role must be OWNER and effective processing status must not be PROCESSING | NOT_FOUND, FORBIDDEN, VALIDATION. The timeout case returns a network error, not a GraphQL errors entry. |
| UnpublishContent    | Mutation | id (ID, required), idempotencyKey (String, required)                           | the full ContentItem fields with publicationStatus confirmed by the server   | stored role must be OWNER                                                        | NOT_FOUND, FORBIDDEN. The timeout case returns a network error, not a GraphQL errors entry.             |

Guard order is fixed so behaviour is predictable. UpdateContent checks NOT_FOUND, then FORBIDDEN, then VALIDATION, then applies only the supplied fields. PublishContent checks NOT_FOUND, then a repeated idempotency key, then effective PROCESSING as VALIDATION, then the dropped role scenario, then OWNER as FORBIDDEN, then applies, then the timeout scenario. UnpublishContent checks NOT_FOUND, then a repeated idempotency key, then OWNER as FORBIDDEN, then applies, then the timeout scenario. GraphQL errors carry the code in extensions.code with the values FORBIDDEN, VALIDATION and NOT_FOUND. An operation name with no handler returns NOT_IMPLEMENTED.

**Value sourcing**:

| Action                              | Value produced / displayed                | Source                                                                                                                                                       |
| ----------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| List content for a workspace        | the items shown                           | GetWorkspaceContent filtered by the supplied workspaceId against the seed store                                                                              |
| Narrow the list by search or filter | the visible subset                        | client state over the list result. Search text is the page input. No server source.                                                                          |
| Show capabilities for a workspace   | role and the four flags                   | GetPermissions. Role is held by the mock server per workspace and starts at the seed role OWNER. Flags are derived from the role by the mapping in **AC-4**. |
| Change the role                     | the new role and flags                    | the SetRole input role, stored by the mock server for that workspace                                                                                         |
| Show one item detail                | the item fields and its workspaceId       | GetContentItem by id from the seed store                                                                                                                     |
| Save title or visibility edits      | the confirmed stored title and visibility | the UpdateContent inputs, checked and stored by the mock server, returned in the mutation result                                                             |
| Publish or unpublish                | the confirmed publicationStatus           | the mutation application on the server, returned in the mutation result. After a timeout, the value comes only from a later GetContentItem refetch.          |
| Block publish for a processing item | the reason text                           | the item processingStatus, or the forced processing scenario override for videos. The switch state comes from the scenario store, set by the page panel.     |
| Refuse a mutation                   | the error message and code                | the guard that fired, per the fixed guard order. The code travels in extensions.code.                                                                        |
| Confirm a timeout outcome           | the true publicationStatus                | GetContentItem after the unknown state. Never the failed mutation call.                                                                                      |

**Key invariants**:

- Every ContentItem belongs to exactly one workspace, and no operation returns or mutates an item outside the workspace its id or workspaceId selects.
- Capability flags are always derived from the current role by the one server side mapping. The client never invents a flag the server did not send.
- No mutation result is shown as final until the mock server returns it. A network timeout leaves the last confirmed status on screen and marks the outcome unknown in the page.
- A repeated idempotency key never applies a change twice and never refreshes updatedAt.
- Scenario switch defaults stay off, and one shot switches clear themselves when they fire.
- Stored processingStatus changes only through seed data. The forced processing switch never writes to the store.

**Security model**:
Roles are OWNER, EDITOR and VIEWER, held per workspace by the mock server. OWNER can view, edit, publish and unpublish. EDITOR can view and edit. VIEWER can view only. The server rechecks the role on every mutation, so hiding a control in the page is never the enforcement. Unknown workspace ids fall back to VIEWER permissions and an empty list, never to OWNER. SetRole is a demo stand in with no caller check, and it must be named as such wherever the demo is described, because a real service would gate it. There is no personal data, no credential and no compliance scope in this feature.

**Configuration required**:
None. No new environment values, packages or credentials. The scenario switches are page state, not configuration.

**Scenario switch behaviour**:

- slowListMs: when above zero, GetWorkspaceContent waits that many milliseconds before replying. The value is read when the operation starts. All other operations ignore it.
- timeoutNextMutation: one shot. Consumed by the next publish or unpublish that passes its guards, per **AC-8**. Refused calls leave it on.
- dropRoleOnNextPublish: one shot. Consumed by the next publish that reaches the role check in the guard order. It sets the workspace role to VIEWER, and that publish then fails with FORBIDDEN. The refreshed permissions query shows the viewer role.
- forceProcessing: level setting. While on, every VIDEO item reads as PROCESSING on the list and detail queries, and publish of a video fails VALIDATION. Stored items are unchanged, so turning it off restores the seeded statuses with no writes.

**Critical test scenarios**:

- Happy path: list each workspace, read permissions, edit an item, publish a ready draft, unpublish a published item, each returning the seeded or updated values. Verifies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-5**.
- Timeout truth: publish with the timeout switch on, confirm the call fails as a network error, then refetch the item and confirm the status is PUBLISHED. Verifies **AC-8**.
- Safe repeat: publish once, publish again with the same key and a new key, and confirm one application. Verifies **AC-7**.
- Auth and permission: publish as EDITOR, edit as VIEWER, publish a PROCESSING item, and drop the role mid publish, confirming FORBIDDEN or VALIDATION each time with the item unchanged. Verifies **AC-6**, **AC-9**.
- Unknown outcome recovery: an unknown id returns NOT_FOUND on detail and on mutation. Verifies **AC-6**.

## Build plan

Ordered for the Skateboard approach recorded in the scope: the thinnest usable whole first, so the app runs against the finished contract at every step, then the failure behaviour on top of it.

1. Expand the seed data to four items per workspace with the coverage in **AC-2**, adjusting the c4 processing status and adding c7 and c8. Satisfies **AC-2**
2. Confirm the operations and types files state the full surface in **AC-1**, adding nothing new to the wire shape. Satisfies **AC-1**, **AC-10**
3. Rework the mock link guard order for the three mutations per the Feature design table, including the VALIDATION cases and the already in target status returns. Satisfies **AC-5**, **AC-6**, **AC-7**
4. Implement the timeout case as apply then lose the reply for publish and unpublish, consuming the switch only after guards pass. Satisfies **AC-8**
5. Align the dropped role and forced processing switches with the guard order and the read overrides in **AC-9**. Satisfies **AC-9**
6. Update and extend the mock link tests: seed counts per workspace, the timeout truth case, the safe repeat cases, and the blank title refusal. The existing expectation that the second workspace holds exactly two items changes with the bigger seed. Satisfies **AC-2**, **AC-6**, **AC-7**, **AC-8**

## Migration plan

**Strategy**: fix in place. The mock link and seed file change under the same operations, so no caller moves and no data migrates. The stored item set is rebuilt from seed on every load, so the expanded seed needs no conversion step.

**Phases**:

1. Land the seed expansion and guard order changes together with their tests. The app stays runnable on the old operations throughout.
2. Land the timeout behaviour change with its updated test, since the previous test asserted the old never applied behaviour.

**Rollback**: revert the single change. Because nothing persists between loads, reverting restores the previous seed set and timeout behaviour with no cleanup.

**Risks**: tests that pin the old seed counts or the old timeout outcome will fail until updated in step 6 of the build plan. The page already guards list and detail rendering by workspaceId, so the larger seed cannot leak items across workspaces visually.

## Consequences

**Positive**:

- Later features build against written guard order, error codes and scenario behaviour instead of reading mock code to infer them.
- The timeout case now demos a genuine unknown outcome, and the check action reveals a changed status.
- Both workspaces can show every filter producing a visible effect, which makes the list feature reviewable at a glance.

**Negative / tradeoffs**:

- The contract lives across the operations file and the types file, so a reader must open both to see the whole surface. A schema file would centralise that at the cost of a second artifact to keep in step.
- The repeated key and already in target status returns make publish and unpublish look forgiving. A stricter contract would error on those calls, at the cost of breaking the honest retry the timeout flow depends on.
- The timeout switch covers publish and unpublish only. A reviewer who expects every mutation to be timable will find edits excluded, by design.

**Neutral**:

- Seed ids c7 and c8 are new. Any saved demo notes naming item positions in the second workspace need a refresh.
- updatedAt now changes only on a real application, so a repeat call leaves the shown timestamp untouched.

## Follow-up

- [ ] Build this feature with /develop against this spec. The page behaviour for unknown outcomes already exists in src/App.tsx and needs no change from this spec beyond the mock behaviour.
- [ ] Capture the apollo-client skill conventions into project context at the next audit. No context file exists yet, so the skill path belongs in the audit output rather than guessed here.
