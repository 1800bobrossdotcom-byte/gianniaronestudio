# Production implementation

Use the project's existing stack and conventions. Design quality includes behavior, resilience, and maintainability.

## Start with structure

- Use native elements for links, buttons, headings, lists, forms, tables, and landmarks.
- Keep DOM order aligned with reading and keyboard order.
- Use ARIA to supplement semantics, not replace native behavior.
- Preserve URL, history, form, and selection behavior users expect.
- Give controls accessible names and visible states.

For complex widgets, prefer an accessible primitive already present in the project. Building a dialog, menu, combobox, tooltip, or roving-tabindex system from scratch requires complete keyboard, focus, dismissal, and screen-reader behavior.

## Responsive behavior

Design around content pressure rather than device labels:

- Identify the first width where the composition fails.
- Recompose rather than merely shrink.
- Preserve task priority when hiding or moving secondary content.
- Let controls wrap or change form intentionally.
- Avoid horizontal scrolling except for content that benefits from a horizontal axis.
- Test zoom and text enlargement, not only viewport width.

At minimum, inspect a narrow mobile width, an intermediate width, and a wide desktop width. Use project breakpoints when they exist.

## Component states

Implement the states the component can actually enter:

- Default, hover, focus-visible, active, selected, and disabled
- Loading, empty, partial, stale, error, and success where relevant
- Validation and recovery
- Long, missing, and localized content
- Permission and offline states when the product supports them

Disabled controls need a reason users can discover. Loading should preserve layout and communicate progress without trapping input.

## Accessibility baseline

- Target the project's stated standard; otherwise use WCAG 2.2 AA as the baseline.
- Maintain visible focus and logical keyboard navigation.
- Ensure text and essential non-text contrast.
- Provide labels, instructions, errors, and status announcements.
- Support reduced motion and avoid flashing content.
- Keep pointer targets usable and separated.
- Preserve meaning at 200% zoom and narrow reflow.
- Test with semantics and behavior, not an automated score alone.

Automated tools catch only part of the problem. Manually exercise the primary flow with a keyboard.

## CSS and tokens

- Reuse tokens before adding values.
- Put repeated product decisions in the design system; keep true exceptions local.
- Prefer layout primitives over positional patches.
- Use logical properties when bidirectionality or writing modes matter.
- Keep specificity predictable.
- Avoid creating a new styling layer for one change.

Do not force every dimension onto a global scale. Typography metrics, hairlines, optical offsets, and data visualization often need domain-specific values.

## Performance

- Reserve media dimensions and avoid avoidable layout shift.
- Load only the font weights and scripts needed.
- Prefer responsive images and appropriate formats.
- Measure expensive blur, filters, masks, large shadows, and scroll-linked effects on target hardware.
- Keep critical interactions responsive during loading.
- Avoid shipping a library for an effect that the existing stack can express simply.

Transform and opacity are often efficient, but not every non-transform animation is automatically wrong. Measure paint, layout, and compositing cost in context.

## Dependencies and external assets

Before adding a package:

1. Check whether the project already solves the problem.
2. Confirm the package improves behavior, not merely appearance.
3. Review size, license, maintenance, and accessibility.
4. Ask the user for permission.

Apply the same rule to font services, image CDNs, analytics, AI generation, and hosted design tools. Never expose private assets or prompts to an external service silently.

## Completion

The implementation is ready only when:

- The primary task works without a pointer.
- The layout survives real content and relevant widths.
- Critical states are represented.
- No new console errors or failed requests appear.
- The rendered interface expresses the agreed design thesis.
- Tests and project checks pass.
