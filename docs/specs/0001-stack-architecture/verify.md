# Verify: Stack and architecture · spec 0001 · updated 2026-12-11

_Steps derived from spec 0001 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

## UI / manual

- [x] Run `npm run dev`, open the app, expect FrameDesk heading, workspace list and content rows loaded through Apollo → scaffold boots
- [x] Switch workspace to Beta Channel, expect Beta items only and no Alpha rows remain → value sourcing workspace isolation
- [x] Open Trailer Cut v2, expect still processing message and Publish disabled → value sourcing processing status

## Commands

- [x] `npm run build` → expect success with no type errors → build passes
- [x] `npm test` → expect 1 smoke test passes → Vitest plus Testing Library

## Acceptance-criteria coverage

- Scaffold boots covered by step 1 · Build passes covered by command 1 · Vitest plus Testing Library covered by command 2 · Workspace isolation covered by step 2 · Processing status covered by step 3
