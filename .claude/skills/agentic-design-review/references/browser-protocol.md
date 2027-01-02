# Browser review protocol

Use available browser tooling to reproduce the interface as a user would. Keep the review read-only unless fixes were requested.

Use a local or staging environment with test data for state-changing flows. On production, stop before submitting forms, completing purchases, sending messages, acknowledging incidents, deleting data, or causing any other state change unless the user explicitly authorized that action.

## Set the state

Record:

- URL or route
- Viewport and zoom
- Theme and motion preference
- Authentication and permission state
- Test data needed for the flow
- Browser and rendering environment when screenshots are compared

Avoid real personal data. Do not bypass authentication or access controls. If only production is available, identify the safe stopping point before interacting.

## Inspect in passes

### 1. Load and orient

- Observe initial loading and layout stability.
- Check console errors and failed required requests.
- Identify the first readable message and actionable control.
- Confirm title, landmarks, and page outline.

### 2. Complete the primary task

- Use the visible controls in their intended order.
- Exercise validation and recovery, not only the success path.
- Observe progress, disabled, pending, success, and failure feedback.
- Confirm URL, history, focus, and state persistence.

### 3. Use the keyboard

- Start from the browser chrome or document beginning.
- Traverse all interactive controls.
- Open, operate, and close overlays and composite widgets.
- Confirm visible focus and restoration.
- Check for unreachable controls or traps.

### 4. Stress the layout

Inspect the project's breakpoints plus:

- A narrow mobile viewport around 320–375 CSS pixels
- An intermediate tablet or compact desktop viewport
- A wide desktop viewport around 1440 CSS pixels
- Increased text size or browser zoom

Check content with long labels, missing media, full collections, and empty states where available.

### 5. Change preferences

- Enable reduced motion.
- Check light, dark, or high-contrast themes when supported.
- Inspect forced colors when the target audience or platform warrants it.

### 6. Capture evidence

For each material visual issue, record:

- Exact state and reproduction steps
- Viewport, zoom, and theme
- Screenshot or DOM evidence when available
- Relevant source location after tracing the cause

Screenshots from different operating systems or font environments are not pixel-equivalent. Use one pinned environment for regression baselines.

## Tool boundaries

- Use accessibility-tree or DOM inspection for semantics; use screenshots for appearance.
- Use deterministic browser tests for regressions; use MCP or interactive tools for exploration.
- Treat automated accessibility output as findings to verify.
- Treat Lighthouse variability as a range; use repeated runs and budgets for CI.
- Never expose a local browser profile, credentials, or private page to an untrusted service.

## Stop conditions

Stop when the scoped flow and required states have been inspected, evidence is sufficient to reproduce material findings, and further browsing would not change the verdict.
