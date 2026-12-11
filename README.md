# FrameDesk

FrameDesk is a small content management app for media teams. You can browse content in two workspaces, search and filter it, open an item, edit its title and visibility, and publish or unpublish it. You can also switch between Owner, Editor and Viewer roles to see how permissions change what you can do. All data comes from a mock GraphQL service that runs in your browser, so every reply is known and repeatable. That makes the app easy to review and easy to test, including the failure cases listed below.

For the design choices behind the app, read the [architecture notes](docs/architecture.md). For the planned build order, read [docs/scope/scope.md](docs/scope/scope.md). Decision records live in [docs/specs/](docs/specs/).

## Run it

You need Node.js (a current long term support release works) and npm.

```bash
npm install
npm run dev
```

Then open the local address the command prints, usually `http://localhost:5173`. If that port is busy, Vite prints the next free address.

Other commands you may want:

| Command                | What it does                                                    |
| ---------------------- | --------------------------------------------------------------- |
| `npm run dev`          | Starts the app for local work                                   |
| `npm run build`        | Type checks the app and builds a production bundle into `dist/` |
| `npm run preview`      | Serves the production build locally                             |
| `npm test`             | Runs the full test suite once                                   |
| `npm run test:watch`   | Runs tests and watches for changes                              |
| `npm run lint`         | Lints the code                                                  |
| `npm run format`       | Formats the code                                                |
| `npm run format:check` | Checks formatting without writing                               |

## Try the app

The mock service starts with the same seed data on every load. There are two workspaces, Alpha Studio and Beta Channel, with four items each. Reloading the page resets everything, including any edits and any failure scenario you turned on.

Good items to use in a demo:

| Item                        | Workspace    | State you can use it for                   |
| --------------------------- | ------------ | ------------------------------------------ |
| Behind the Scenes Photo Set | Alpha Studio | Draft and ready, so you can publish it     |
| Beta Launch Teaser          | Beta Channel | Draft and ready, so you can publish it     |
| Trailer Cut v2              | Alpha Studio | Seeded as still processing                 |
| Studio Tour Clip            | Beta Channel | Seeded as still processing                 |
| Interview Transcript        | Alpha Studio | Archived, with processing marked as failed |

A plain tour of the app:

1. Pick a workspace with the workspace switcher. Switching clears the open item and the search and filters at once, so you never see the old workspace list under the new name.
2. Search by words in the title, or narrow the list by type, publication status, visibility and processing status. If nothing matches, you get a clear message and a Clear filters button.
3. Open an item to see its publication, processing and visibility badges. As Owner you can change the title and visibility and save. Saving updates the list and the detail view together. A blank title is refused with a plain message.
4. Publish a draft, or unpublish a published item. While the request runs you see a pending label. Success shows the status the server confirmed. Failure keeps the old status on screen and shows the error with a retry path.

Roles change the controls at once, with no page reload:

| Role   | What the person can do                                                       |
| ------ | ---------------------------------------------------------------------------- |
| Owner  | View, edit, publish and unpublish                                            |
| Editor | View and edit. Publish and unpublish stay off, with a hint that explains why |
| Viewer | View only. Editing and publishing stay off, and the list still works         |

The buttons going off is only a convenience for the person using the app. The mock service also checks the role on every mutation and refuses work the role does not allow. If a click reaches the server after permissions dropped, you see a clear refusal and the controls return to what the server now allows.

## Reproduce the four failure cases

The Failure scenarios panel sits on the page. Every case starts off, every case can be turned on and off live, and Turn all off resets the panel. Use these steps to demo each case.

### 1. Slow list replies

1. Tick Slow list replies. Replies take about 2,500 ms.
2. Switch workspace, for example from Alpha Studio to Beta Channel.
3. You see a loading state. The old Alpha Studio list does not flash in the Beta Channel view, and no wrong empty message appears.
4. Wait for the reply, or untick the box (or press Turn all off) to load at normal speed.

Why it holds: the list view only shows items that belong to the selected workspace, and switching workspace asks the server for the new workspace list and permissions right away.

### 2. Dropped permission on publish

1. Stay signed in as Owner. Tick Drop role on next publish.
2. Open a draft that is ready to publish, such as Beta Launch Teaser, and press Publish.
3. The service drops the role to Viewer before it checks the publish request, then refuses with a clear permission message.
4. The app fetches the new permissions and restores the detail controls to match. You are now Viewer, so editing and publishing stay off. The publish did not happen, and the item still shows its confirmed draft status.
5. Pick Owner again in the role switcher if you want to restore full control. The scenario toggle turns itself off after it fires once.

### 3. Timeout on publish, with the outcome unknown

1. Tick Timeout next publish. Open a draft that is ready, and press Publish.
2. The service saves the publish, then reports a network timeout instead of an answer. From the app side, you cannot know whether the publish landed.
3. The app never shows a final status the server has not confirmed. The item is marked Outcome unknown, publishing and editing stay off for that item, and you get a Check status button instead of a blind retry.
4. Press Check status. The app asks the server again, clears the unknown mark, and shows the confirmed published status.

One subtle point worth showing a reviewer: in this case the publish really did land on the server before the timeout. Check status is how you learn the truth. If a publish is retried with the same key after a normal failure, the service returns the current item without applying the change twice.

### 4. Video still processing

1. Tick Force video processing. Every video now reports as processing in the list and in the detail view. The stored item does not change, so unticking restores the ready state at once.
2. Open a video, such as Beta Launch Teaser. You see a message that the item is still processing and cannot be published yet, and the Publish button stays off.
3. The service also refuses a publish request for a processing item if one gets through, so the rule holds on both sides.
4. Untick the box to turn the case off. Trailer Cut v2 and Studio Tour Clip are also seeded as processing if you want the same state with no scenario turned on.

## Tests

Run the suite with:

```bash
npm test
```

Tests sit beside the source they cover, in files named like `App.test.tsx` or `mockLink.test.ts`. The mock service tests cover the seed data, the permission and processing guards, safe repeats of publish requests, and the timeout case where the change lands but the reply is lost. The app tests drive the real app through the mock service and cover workspace switching, search and filters, content detail and editing, live role switching, and the failure scenarios above.

## Notes on honesty

This app was developed with AI assistance, directed and reviewed by a me. The specs in `docs/specs/` record the decisions, and `docs/scope/scope.md` tracks what is built and what is still open. The mock service is a simulation in the browser. It is not a real backend, it does not check real identity, and nothing is saved after a reload. See the [architecture notes](docs/architecture.md) for what is left undone and why.
