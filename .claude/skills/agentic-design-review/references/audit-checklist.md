# Audit checklist

Use this checklist selectively. Focus on the routes, components, and user states within scope.

## Product and content

- Primary audience and task are identifiable.
- Headings, actions, and navigation use concrete language.
- Claims are supported and sample data is labeled.
- Required legal, privacy, consent, or pricing details are reachable.
- Empty and error states explain the next action.
- Destructive actions disclose consequences and offer confirmation or undo as appropriate.

## Structure and semantics

- Page title and language are correct.
- Landmarks and heading levels form a useful outline.
- Lists, tables, figures, and form groups use suitable elements.
- Buttons perform actions; links navigate.
- DOM order remains meaningful without CSS positioning.
- Repeated regions have distinguishable names when needed.

## Keyboard and focus

- Every interactive element is reachable and operable.
- Focus order follows the task and reading order.
- Focus is visible against all backgrounds and states.
- Opening an overlay moves focus appropriately.
- Closing an overlay restores focus.
- No keyboard trap exists.
- Composite widgets follow their expected key model.
- Skip navigation exists when repeated content warrants it.

## Forms and feedback

- Inputs have persistent labels.
- Required format and constraints are available before submission.
- Errors identify the field, explain the issue, and suggest recovery.
- Error summaries and status changes are announced when appropriate.
- Autofill, paste, password managers, and input modes are not blocked.
- Loading and submission states prevent accidental duplication without hiding progress.

## Visual access

- Normal and large text meet the required contrast.
- Focus indicators and essential graphical controls remain distinguishable.
- Color is not the only state signal.
- Text can resize without clipping or loss.
- Content reflows at narrow widths without two-dimensional scrolling, except where intrinsically needed.
- Pointer targets are large and separated enough for the context.
- Informative media has useful alternatives; decorative media is ignored.

## Responsive and content stress

- Navigation remains complete and operable.
- Priority survives reordering or collapse.
- Long labels, names, numbers, and translated strings wrap safely.
- Tables have a deliberate narrow-screen strategy.
- Sticky elements do not cover content or controls.
- Fixed heights do not clip dynamic content.
- Images retain useful focal points.
- Safe areas and virtual keyboards are considered for mobile controls.

## Hierarchy and composition

- The first viewport communicates context and next action.
- Type roles are visually distinguishable.
- Alignment and spacing reveal relationships.
- Repetition supports scanning rather than flattening the page.
- Dense and quiet areas correspond to user attention.
- Borders, surfaces, and shadows explain grouping or elevation.
- The page has a macro composition beyond a stack of components.

## Distinctiveness

- Major choices can be explained by product or audience evidence.
- A signature behavior or motif appears at meaningful moments.
- The visual system survives logo removal.
- Imagery and copy are specific to the subject.
- Familiar patterns are adapted to content rather than decorated generically.
- Multiple unrelated effects are not competing for identity.

## Motion and interaction

- Feedback begins promptly.
- Animations can reverse or accept new input.
- Frequent actions do not wait for decorative movement.
- Motion does not move reading or pointer targets unexpectedly.
- Reduced-motion mode preserves state and meaning.
- Content does not flash more than three times in one second at a size or intensity that creates seizure risk.
- Auto-playing or looping content can be paused when necessary.
- Scroll effects do not block native scrolling or create nausea.

## Performance and resilience

- Critical content is not delayed by nonessential assets.
- Media dimensions limit layout shift.
- Font loading has an acceptable fallback.
- The page remains usable on slow loading and failed optional requests.
- Expensive visual effects are scoped and measured.
- No new console errors, hydration failures, or broken requests appear.
- Third-party code and assets have an explicit product reason.

## Design-system integrity

- The nearest applicable `DESIGN.md`, tokens, and rendered components agree.
- New values represent roles or documented exceptions.
- Components share behavior as well as appearance.
- Theme and state variants are covered.
- Generated token artifacts are not edited as competing sources.
- A local fix has not unintentionally changed global behavior.

## Evidence quality

- Every blocker or major issue has a reproducible state.
- Visual claims include viewport and theme.
- Accessibility claims identify the interaction or criterion involved.
- Performance claims come from measurement rather than property folklore.
- Subjective alternatives are labeled as opportunities.
