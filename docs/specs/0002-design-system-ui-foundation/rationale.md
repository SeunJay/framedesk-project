# 0002 Rationale

## Context

> ⚠️ Premise note: The scope budgets about 10 minutes for feature 3, but a full Tailwind, shadcn and folder migration is larger than that. The risk is spending the assessment's time on tooling instead of the four failure cases the brief weights highest. The mitigation is the small core component set, the feature by feature migration, and no Storybook or showcase. If time runs short, the shell and the shared controls can ship first, and the remaining slices can follow.

FrameDesk is a 3 hour senior frontend assessment. The app already has a working UI in plain CSS: one global stylesheet, a token file, and class names such as `panel`, `badge` and `toolbar`. The scope's feature 3 asks for a design system and UI foundation: type size, spacing, color, a clear focus ring, and a small set of shared controls. The current code meets the behaviour but not the structure: there is no component library, the folder layout is flat, and every new screen would copy the same class names.

The assessment weights GraphQL and state management highest, then architecture, interface quality, reliability and testing. A design system helps the architecture and interface scores, but it can also eat time. The app must stay shippable at every step, and the reviewer drives it live, so focus, responsive behaviour and clear states matter more than visual polish.

The forces: a 3 hour timebox, a small codebase (14 source files), no backend, no design tool, no images, and a need to explain the choices to a reviewer. The current tokens already define a purple brand and a light and dark palette, so the theme can move rather than be invented.

## Options considered

### Option 1: Tailwind CSS v4, shadcn/ui and feature folders (chosen)

Install Tailwind v4 with the Vite plugin, initialize shadcn with the core components in `src/shared/ui`, and reorganize `src` into `app`, `features` and `shared`. Migrate the existing UI in the same feature.

**Pros**:

- One styling system and one token source.
- Accessible primitives from Radix, with a strong focus ring.
- Feature folders make the architecture legible.
- The purple brand and dark mode carry over.

**Cons**:

- New dependencies and a migration across every UI file.
- shadcn copies code into the repo, so the project owns it.
- Tailwind v4 is newer, so some online examples are v3.

### Option 2: Keep plain CSS, add a small component layer

Keep the current global stylesheet and tokens, and extract the repeated class names into a few React components. No new styling dependency.

**Pros**:

- No new dependencies and the smallest diff.
- The current look and tests stay as they are.

**Cons**:

- No component library, so every control is hand built.
- The folder layout stays flat, so the architecture score does not improve.
- The design system is a set of local conventions, not a shared system.

### Option 3: Tailwind plus hand built components

Install Tailwind v4 and build the shared controls by hand, without shadcn. Keep the feature folder layout.

**Pros**:

- Fewer dependencies than shadcn.
- Full control of every control's markup and API.

**Cons**:

- You rebuild focus management, labels and variants that shadcn already provides.
- More code to write and test inside the timebox.
- Accessibility is your responsibility on every control.

### Option 4: CSS Modules or styled components plus feature folders

Keep component scoped CSS with CSS Modules or a CSS in JS library, and reorganize the folders.

**Pros**:

- Scoped styles with no global class collisions.
- A familiar pattern for teams that prefer CSS files.

**Cons**:

- No utility system, so spacing and color still drift.
- A CSS in JS runtime adds bundle and setup cost.
- The reviewer sees less of a standard, recognizable system.

## Rationale

Option 1 fits the forces. The current CSS is already token based, so the theme moves into Tailwind variables rather than being invented. shadcn gives accessible primitives and a consistent API for the controls the scope names, and its code lives in the repo, so the project can change it. Feature folders make the architecture easy to explain, which the assessment rewards. The cost is a migration and new dependencies, but the codebase is small (14 source files) and the migration is sliced so the app stays runnable.

Option 3 is the runner up if the team wants fewer dependencies. It keeps Tailwind but pays for hand built accessibility. Option 2 is the smallest change but leaves the architecture and the shared system where they are. Option 4 adds a runtime and does not solve the spacing and color drift.
