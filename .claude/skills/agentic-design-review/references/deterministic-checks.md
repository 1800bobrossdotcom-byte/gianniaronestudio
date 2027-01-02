# Deterministic checks

Use runnable detectors to produce citable evidence. They complement—not replace—browser and manual review.

## When to run

Run [`scripts/detect-generic-patterns.mjs`](../../../scripts/detect-generic-patterns.mjs) when:

- Reviewing or finishing frontend changes
- The repository contains CSS/HTML/JS/TS/JSX/TSX (or similar) under the scoped paths
- You need source-backed evidence for generic-template signals

Skip when the scope is non-UI, or when no scannable files exist. Say so explicitly.

From a checkout of this repository:

```bash
node scripts/detect-generic-patterns.mjs path/to/ui --json
```

In a consumer project that cloned or vendored the scripts:

```bash
node path/to/agentic-design/scripts/detect-generic-patterns.mjs src/ --json
```

Exit codes: `0` clean, `1` minor/opportunity findings, `2` major findings.

## How to cite

Map each detector finding into the review report format:

```text
[Severity] Title
Evidence: path:line (detector:<id>)
Impact: …
Recommendation: …
Source: detector
```

Prefer the script’s JSON `findings[]` objects. They follow [`schemas/review-finding.schema.json`](../../../schemas/review-finding.schema.json).

## Severity rules

- Detector aesthetic matches are **opportunity** or **minor** unless the rule is about access/motion safety.
- `motion-without-reduced-motion` is **major** because it affects users who prefer reduced motion.
- Detectors must **never** emit **blocker**. Reserve blockers for broken tasks, severe access failures, data loss, or unusable required viewports—confirmed manually or in the browser.
- If a flagged pattern is intentional and brief-aligned, keep it as an opportunity or dismiss with a one-line rationale. Do not inflate severity.

## What remains judgment-only

- Subject specificity and brand fit
- Whether hierarchy is clear in the rendered page
- Content quality and fabricated claims
- Keyboard order, focus visibility, and real interaction behavior
- Whether a signature device helps or distracts

## After fixes

Re-run the detector on the same paths. Stop the fix loop when no blockers or majors remain and remaining detector hits are only opportunities you have consciously accepted.
