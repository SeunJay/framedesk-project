# Verify: GraphQL schema and mock service · spec 0003 · updated 2026-12-11

_Steps derived from spec 0003 acceptance criteria. `/check verify` runs these; `/test` can later lock the durable ones._

## UI / manual

- [ ] Open Alpha Studio then Beta Channel in the workspace switcher → expect four items in each workspace covering VIDEO, IMAGE, ARTICLE, DRAFT, PUBLISHED, ARCHIVED, PUBLIC, PRIVATE, READY, PROCESSING, FAILED → AC-2, AC-3
- [ ] Read permissions for each known workspace, then for an unknown workspace id → expect OWNER flags for known workspaces and VIEWER flags for the unknown id → AC-4
- [ ] Set role to EDITOR and publish a ready draft → expect FORBIDDEN with the item unchanged → AC-5, AC-6
- [ ] Set role to VIEWER and save an edit → expect FORBIDDEN with the item unchanged → AC-6
- [ ] Clear the title to blanks and save, then try an invalid visibility value → expect VALIDATION each time with title and visibility unchanged → AC-6
- [ ] Publish a ready draft as OWNER, repeat with the same idempotency key, then repeat with a new key → expect one application, unchanged updatedAt on repeats, success both times → AC-5, AC-7
- [ ] Turn on the timeout switch and publish Behind the Scenes Photo Set → expect outcome unknown, then press Check status → expect PUBLISHED revealed by the refetch → AC-8
- [ ] Turn on the timeout switch and unpublish a published item → expect outcome unknown, then press Check status → expect DRAFT revealed by the refetch → AC-8
- [ ] Try to publish a PROCESSING item with the timeout switch on → expect VALIDATION and the timeout switch still on afterwards → AC-6, AC-8
- [ ] Turn on drop role on next publish and publish a ready draft → expect FORBIDDEN, role refreshed to VIEWER, item unchanged → AC-9
- [ ] Turn on forced processing with a ready video selected → expect PROCESSING on list and detail reads and VALIDATION on publish, then turn it off → expect READY restored with no stored change → AC-9
- [ ] Query an unknown content id on detail and on each mutation → expect NOT_FOUND each time → AC-6
- [ ] Narrow the workspace list with search text and each filter → expect the visible subset to change over the workspace list only, with the list query still taking workspaceId only → AC-10

## Commands

- [ ] `npm test` → expect all tests pass → AC-2, AC-6, AC-7, AC-8, AC-9
- [ ] `npx vite build` → expect a successful build → AC-1

## Acceptance-criteria coverage

- AC-1 covered by the Commands build step and by every UI step running over the operations and types contract
- AC-2 covered by the workspace switcher step and by `npm test`
- AC-3 covered by the workspace switcher step
- AC-4 covered by the permissions step and the role steps
- AC-5 covered by the publish, unpublish, and edit steps
- AC-6 covered by the editor, viewer, blank title, invalid visibility, processing, and unknown id steps and by `npm test`
- AC-7 covered by the repeated key step and by `npm test`
- AC-8 covered by both timeout steps and the refused call step and by `npm test`
- AC-9 covered by the dropped role step, the forced processing step, and by `npm test`
- AC-10 covered by the search and filters step

## Permissions and live role switching

- [ ] Open Behind the Scenes Photo Set, then change Role to Viewer -> expect Save changes, Publish and Unpublish disabled at once, title disabled, and read only hint shown, with no reload -> AC-4
- [ ] Change Role to Editor while detail is open -> expect title enabled, Save changes enabled, Publish and Unpublish disabled, and editor hint shown -> AC-4, AC-6
- [ ] As Editor, rename Launch Announcement Reel and save -> expect list and detail show the new title, and Publish stays disabled -> AC-4, AC-5, AC-6
- [ ] As Viewer, browse the list and open Launch Announcement Reel -> expect detail loads read only and the list stays browsable -> AC-4
- [ ] Turn on Drop role on next publish, click Publish, then expect a clear permission alert, DRAFT kept, role refreshed to Viewer, and controls restored to read only -> AC-6, AC-9
- [ ] Change Role back to Owner after that refusal -> expect Publish enabled again for a ready draft -> AC-4, AC-9
- [ ] Run the permission test file -> expect live switching and refusal recovery cases pass -> AC-4, AC-6, AC-9

## Failure scenario controls

- [ ] Fresh load, look at the panel at the top of the page -> expect all four cases off (Slow list replies, Timeout next publish, Drop role on next publish, Force video processing) -> AC-8, AC-9
- [ ] Tick Slow list replies, then switch workspace -> expect no Alpha item shows in Beta and no empty message flashes, then Beta items arrive late from the server -> AC-3, AC-9
- [ ] Open Beta Launch Teaser, tick Force video processing -> expect the still processing message at once and Publish disabled, then untick it -> expect the message clears and Publish enables again -> AC-6, AC-9
- [ ] Open Behind the Scenes Photo Set, tick Drop role on next publish and click Publish -> expect a clear refusal, DRAFT kept, the tick clears itself, and role controls restore -> AC-6, AC-9
- [ ] Open Behind the Scenes Photo Set, tick Timeout next publish and click Publish -> expect outcome unknown with DRAFT still shown and no PUBLISHED shown, then click Check status -> expect PUBLISHED confirmed by the server -> AC-8
- [ ] Tick two cases, then click Turn all off -> expect every case off with defaults restored -> AC-8, AC-9
- [ ] Run the failure scenario test file -> expect all five cases pass, and run the full test suite -> expect 115 tests pass -> AC-3, AC-6, AC-8, AC-9
