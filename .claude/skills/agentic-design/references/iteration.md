# Browser iteration

Rendered evidence is required for visual claims. Use the browser, preview, or screenshot tools already available in the environment.

## Prepare

1. Check whether a suitable server is already running before starting another.
2. Identify the target route and required state.
3. Use deterministic data when possible.
4. Record the viewport, theme, user state, and motion preference.
5. Keep private data out of screenshots and third-party services.

Do not install browser tooling or expose a local server externally without permission.

## First pass: function

Confirm:

- The route loads without new console errors or failed required requests.
- Primary actions complete and produce the expected state.
- Links, forms, overlays, navigation, and history behave correctly.
- Loading, empty, error, and recovery paths remain usable.

Fix functional failures before visual polish.

## Second pass: structure

At narrow, intermediate, and wide widths, inspect:

- Reading order and primary task prominence
- Header and navigation behavior
- Line length, wrapping, clipping, and overflow
- Stable alignment anchors
- Density and whitespace rhythm
- Media crops and aspect ratios
- Sticky and fixed elements at viewport edges
- Long content and localization pressure

Do not evaluate mobile only from a resized desktop screenshot. Interact with the recomposed layout.

## Third pass: access

Use keyboard-only input for the primary flow:

- Focus begins and moves logically.
- Focus is visible against every state.
- No content is trapped behind an overlay.
- Menus, dialogs, tabs, and composite widgets follow expected behavior.
- Errors and status changes are announced where necessary.
- Zoom, text enlargement, and reduced motion preserve the task.

Run automated accessibility checks when the project already supports them, then manually inspect the findings. A clean automated report is not proof of accessibility.

## Fourth pass: visual thesis

Compare the rendered result with the design thesis:

For a constrained component or product change, evaluate local hierarchy and fit with the existing system; skip first-impression, signature, logo-removal, and full-page tests that are outside scope.

- Is the intended first impression visible immediately?
- Does the signature device support the content?
- Are hierarchy and action clear without reading every word?
- Does the system feel specific after removing the logo?
- Are repeated patterns varied by content need rather than decoration?
- Does any effect compete with the task?

Capture screenshots from the same state and viewport when comparing iterations.

## Iterate by impact

Fix in this order:

1. Broken task or inaccessible behavior
2. Responsive and content failures
3. Hierarchy and legibility
4. Inconsistent system decisions
5. Motion and interaction feel
6. Optical details

Change one system-level cause before patching many symptoms. Recheck the full surface after each structural change.

## Stop conditions

Stop when:

- Required behavior and states pass.
- No blocker or major review finding remains.
- The concept is recognizable and consistent.
- Relevant widths and input modes work.
- Further changes are subjective alternatives, not clear improvements.

Record remaining assumptions instead of polishing indefinitely.
