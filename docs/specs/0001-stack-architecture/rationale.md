# 0001 Rationale

Decision history moved from spec 0001 by /develop when saving verify steps. Build spec stays in index.md.

## Context

FrameDesk is a 3 hour senior frontend assessment for fictional media content across two workspaces. The brief requires React or Next.js, TypeScript, a GraphQL client, a mocked GraphQL service, live role switching for Owner, Editor and Viewer, and proof of four failure cases (workspace switch race, permission change mid session, uncertain mutation outcome after a timeout, video still processing). Evaluation weights GraphQL and state management highest, then architecture, interface quality, reliability and testing.

Forces shaping this choice: no backend infrastructure is allowed or needed; the reviewer drives failure cases live in 60 minutes; the build must stay shippable inside 3 hours with a buffer; workspace isolation must be provable, not just claimed; the client must never present an unconfirmed mutation as final. A server framework would add routing, server components and deployment surface with no benefit for a client only mock. A deep component library would add install and learning cost while the brief rewards your own interface judgment.


## Options considered

### Option 1: Vite plus React plus Apollo Client plus custom mock link (chosen)

A static Vite build serves the app. Apollo Client runs all queries and mutations. A custom Apollo Link (a middleware step that returns mock GraphQL results instead of network calls) holds seed data, applies delays and failures from a scenario object, and enforces roles server side in the mock.

**Pros**:

- Fastest path to a runnable app and a deployable preview (a static build any host can serve)
- Mock behaviour lives in one place with direct access to delay, error and timeout switches
- Apollo cache gives list and detail consistency after mutations with refetch as backup
- Full control of error shapes, including partial data and timeout errors

**Cons**:

- You write and own the mock link instead of reusing a maintained mocking tool
- Static hosting only, no server rendering story (not needed here)

### Option 2: Next.js plus Apollo Client plus route handler mock

Next.js would host a GraphQL mock endpoint as a server route and render pages on the server.

**Pros**:

- Real HTTP GraphQL endpoint, closer to production shape
- Easy deploy to a Node host

**Cons**:

- Server and routing setup eats time the brief does not reward
- Slower iteration and more failure surface (ports, env, server errors) during a 3 hour build
- No gain for the four failure cases, which are client cache and state behaviours

### Option 3: React plus urql plus mock exchange

urql (a lightweight GraphQL client) with a custom exchange (its middleware step) for mocks.

**Pros**:

- Smaller client bundle and simpler cache model to explain
- Good ergonomics for documents and exchanges

**Cons**:

- Less reviewer familiarity and fewer standard patterns to talk through live
- Cache update patterns for list plus detail are less widely known than Apollo patterns


## Rationale

The assessment is won or lost on cache behaviour, error handling and live demo control, not on hosting shape. Option 1 puts the mock, the delays and the failure switches in one typed module the reviewer can inspect, and keeps Apollo as the single source of server truth so stale workspace data, permission refetches and timeout recovery all have one clear mechanism. Next.js adds server surface that cannot help those behaviours inside the timebox. urql is credible but Apollo patterns (cache keys, refetchQueries, error policies, MockedProvider style tests) are the shared vocabulary reviewers expect to walk through.

Runner up: Option 2 if a deployed preview with a real endpoint matters more than build speed. You would pay setup time and debug server issues for no extra proof on the four scenarios.

