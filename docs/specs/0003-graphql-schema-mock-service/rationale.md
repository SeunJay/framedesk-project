# 0003. GraphQL schema and mock service for FrameDesk: rationale

## Context

Feature 1 scaffolded a working mock link, seed data, operations and types, and spec 0001 recorded the cross cutting contracts those pieces must honour. That scaffold was a starting point, not a designed contract. Three gaps matter for every later feature.

First, the timeout case does not teach the case it exists for. Today a timed out publish never lands on the server, so checking the status afterwards always shows the old status. A reviewer can never see a changed status revealed by a check, which is the whole lesson of an unknown outcome.

Second, the seed data is thin and uneven. One workspace has four items and the other has two, no item carries a FAILED processing status, and some filter choices in the list view can only ever show an empty result.

Third, several guard rules live only as code paths inside the mock link. The order of checks on publish, the meaning of a repeated idempotency key (the client generated key that makes a retry safe), and the exact error codes are nowhere written down, so later features would have to guess at them.

Nothing regulates this data. It is fixed demo content with no personal data, no payments and no compliance scope, so the security concern is only about honouring the role rules the product already states.

## Options considered

### Option 1: Fix the existing mock link in place, operations as the contract

Keep the gql operations plus TypeScript types as the one contract, keep the custom Apollo Link in the browser driven by the scenario store, expand the seed data, and tighten the guard order and timeout behaviour inside the existing module.

**Pros**:

- One module still controls every failure case live from the page, with no second process for a reviewer to start
- No new tooling, no generated files to keep in step, and the code a reviewer reads is the code that runs
- The change stays small enough to land as one reviewable step while the app keeps working throughout

**Cons**:

- The contract is implied by operations and types rather than stated in a standalone schema file, so a reader must open two files to see the whole surface
- Mock behaviour is simulated in the browser, so network errors are shaped by hand rather than produced by a real transport

### Option 2: Add a schema description file with generated types

Add a schema.graphql file as the formal contract and generate the TypeScript types from it, keeping the custom mock link as the runner.

**Pros**:

- The contract reads as one standalone document a reviewer can scan without opening component code
- Generated types cannot drift away from the stated schema

**Cons**:

- Two artifacts now describe the same surface and both must be kept in step by hand during a short build
- Code generation adds a build step and a tool choice that this feature does not otherwise need

### Option 3: Standalone local GraphQL server

Run a small GraphQL server beside the app and point the Apollo client at it over HTTP, with the seed store and scenario switches moved into that server.

**Pros**:

- Behaviour over a real network matches production more closely, including real transport failures
- The server can be exercised by other clients besides this page

**Cons**:

- A reviewer must start and keep alive a second process before the demo works at all
- Scenario switches move off the page boundary, so live toggling needs a settings channel built for the purpose
- The extra moving parts cost build time this plan does not have

## Rationale

Spec 0001 already chose the custom mock link and the scenario store, and the scaffold proved that choice works end to end. Replacing the runner now would spend the timebox rebuying behaviour that already exists, which is why option 3 loses despite its closer match to a real network. Option 2 earns rigour the build cannot yet use: with eight operations and one consumer, a generated step guards against drift that a single file review already catches, and it adds a second artifact to maintain during the most time pressed features. Keeping operations as the contract does leave the surface spread across two files, and that cost is accepted openly in the consequences below.

The timeout change is the one behaviour this spec deliberately reverses. Spec 0001 states the rule that the client never shows a final status the server has not confirmed, and checking the status is the recovery path. A timeout that never applied would make that recovery path show nothing new, so the case would demo a warning label instead of an unknown outcome. Applying the change and losing the reply makes the unknown state real, and the idempotency key keeps the honest retry safe.

Two smaller calls were settled here rather than asked, because the current code and spec 0001 already lean one way. The timeout switch covers publish and unpublish only, matching the unknown outcome flow the page already implements, rather than also timing out edits. A repeat idempotency key returns the current item instead of erroring, because the timeout recovery path depends on safe repetition. The runner up for that call, erroring on a repeat, would punish exactly the retry the flow teaches.
