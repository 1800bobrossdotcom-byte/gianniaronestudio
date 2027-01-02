# Motion

Motion should explain change, preserve continuity, provide feedback, or add character at a meaningful moment. It should not make routine work wait.

## The motion gate

Before animating, answer:

1. **What changed?** State, hierarchy, position, visibility, progress, or context.
2. **What does motion explain?** Cause, destination, relationship, or feedback.
3. **How often does it happen?** Rare moments can carry more expression; repeated actions should be fast and quiet.
4. **Can the user interrupt it?** Input should win over choreography.
5. **What happens with reduced motion?** Preserve information without the movement.

If there is no useful answer, do not animate.

## Motion hierarchy

Use a small vocabulary:

- Immediate state feedback for press, selection, validation, and toggles
- Short continuity transitions for local reveal, reorder, expand, or mode change
- Larger transitions only for infrequent navigation or narrative moments
- Ambient motion only when it communicates live state and does not distract

One focal motion is usually stronger than many unrelated effects.

## Timing and easing

Choose timing from distance, mass, frequency, and importance:

- Frequent controls should settle quickly.
- Larger spatial changes may need more time to remain legible.
- Entrances can decelerate; exits often accelerate.
- Continuous user-driven movement should follow input rather than a fixed duration.
- Springs should model a useful physical relationship, not add bounce by default.

Avoid a single duration and easing curve for every component. Avoid long staged reveals that delay access to content.

## Continuity and interruption

- Animate from the current visual state, not a stale assumed state.
- Preserve velocity when a gesture hands off to an animation where the framework supports it.
- Let a reversal begin immediately.
- Keep focus and hit targets synchronized with what users see.
- Do not animate an element that has already become inaccessible or non-interactive.

For drag, swipe, pan, or rubber-band behavior, test pointer cancellation, touch scrolling, bounds, and keyboard alternatives.

## Performance

Prefer properties with predictable rendering cost, but measure the real page:

- Transform and opacity are usually safe starting points.
- Layout animation can be appropriate when the scope is small and measured.
- Filters, masks, backdrop blur, large shadows, and fixed layers can be costly.
- Scroll-linked effects need testing on low-power and touch devices.
- Avoid perpetual work when the element is offscreen.

Do not use `transition: all`; list the properties that are intended to change.

## Reduced motion

Respect `prefers-reduced-motion`:

- Remove parallax, large spatial travel, auto-panning, and decorative loops.
- Replace movement with an immediate state change or a subtle opacity transition when appropriate.
- Keep progress, validation, and status information available.
- Do not disable focus or other non-motion feedback.

Reduced motion is a different presentation of the same information, not a blank interface.

## Review

Exercise motion with:

- Rapid repeated input
- Reversal before completion
- Keyboard and assistive technology
- Slow network or delayed content
- Narrow and wide layouts
- Reduced-motion preference
- A performance trace when effects are substantial

Remove motion that obscures causality, causes missed input, shifts reading targets, or competes with the primary task.
