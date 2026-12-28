# Implementation Fidelity

Verify the chosen experience, including any approved differences from the reference. A passing build alone cannot establish fidelity. Review-only requests permit inspection and reporting within scope. Do not fix production code without authority.

## Adaptive verification budget

Choose depth per risk, change radius and what the user requested. A simple update needs no full-site audit.

| Depth | Use when | Coverage |
| --- | --- | --- |
| Light | Local reversible edit | Reproduce the change, check the expected result and adjacent regression such as focus, contrast or wrapping. |
| Standard | Page or linked feature | Complete a representative journey on wide and narrow screens, include alternative input, errors and affected dependencies. |
| Deep | Shared engine, critical task, complex state or integration | Exercise critical journeys, rapid sequences, adverse conditions, recovery, meaningful device variants and regressions. Use authorized fixtures. |

## Hybrid Fidelity Verification

1. **Set expectations first.** Resolve the latest scoped decision and matching Lab mix using the [blueprint](blueprint.md). Name the behavior and revision. Distinguish the approved experience from the source inspiration. Define an observable outcome and any justified tolerance before judging. Avoid invented precision and percentages.
2. **Match conditions.** Use [available tools](observe.md). Record viewport, pixel ratio, device or emulation, input, content, scroll origin, data state, network and cache as relevant. Confirm the intended element receives input, the intro is clear and the visible content is ready. If readiness is uncertain, wait within a bound, retry from a known state or mark unverified. An early screenshot or moving document behind an overlay proves little.
3. **Observe.** Combine visual inspection, browser automation or project tests and hands-on visitor tasks as available. Use matched captures and [input replay](motion.md) when possible. Sample before, onset, middle, settling and interruption. For limited tools inspect code or stills and mark untested runtime behavior explicitly. A screenshot cannot prove timing. Emulation cannot establish physical-device performance.
4. **Compare.** Record the actual result, conditions and evidence for each material expectation. Identify an agreed adaptation, implementation miss, changed preference, uncertain observation or subjective decision. Check the user goal even when component tests pass.
5. **Correct and retest.** When authorized, prioritize blockers and major deviations, then meaningful minor differences. Reproduce, identify a cause, make a bounded change and rerun the same check plus affected regressions. Keep failed and passing revisions distinct. For a preference change follow [change impact](implementation.md#change-impact-analysis).
6. **Close.** If the same failure repeats with no progress, change the hypothesis, evidence or method. Continue promising permitted approaches. Stop when agreed checks pass, a real limit remains or an unresolved choice requires the user. Respect time, cost and permission limits. Never silently waive a critical failure or pursue arbitrary pixel perfection. Complete independent checks. Use [delivery](delivery.md) and provide a [visual report](fidelity-report.md) only when useful and requested.

## Select the relevant dimensions

| Dimension | What to test |
| --- | --- |
| Visual | Compare equivalent states for hierarchy, typography, crop, spacing, contrast, transparency and cross-page consistency. Explain deliberate content differences. |
| Motion | Test actual input, delay, order, speed, easing, momentum, exit, reversal and interruption. Compare a visible anchor as well as scroll position. Report sample gaps and limits. |
| Interaction | Switch targets rapidly, cancel, reopen and return. Last input wins. Look for jumping controls, lost position, duplicate actions and stale content. |
| Responsive | Check long content, useful widths, resize or landscape, focus, touch alternatives to hover and reduced motion. Compare the benefit across devices. |
| Functional | Follow the action to its visible outcome. Include waiting, empty, failed and recovery paths. Distinguish mock completion from a real transaction. Avoid live effects without permission. |
| Experience | Try a realistic task from entry to outcome. Note friction, obstructive motion and recovery cost. Attribute subjective judgments to the reviewer. Ask for taste decisions only when they matter. |

For speed or scale claims, apply the [evidence lifecycle](workflow.md) and [performance comparison](performance.md) in addition to this verdict. Keep acceptable adaptive differences explicit. Offer the [unified report](project-report.md) for a combined review.

## Evidence and verdict

For each claim keep the behavior, build or preview revision, action, expected result, observation, method, limits, verdict and next action. Label measured data, observation, user opinion, historical evidence, illustration and simulation accurately. Archive evidence stays tied to its original version. Never describe it as a fresh run.

- **Verified** — direct, applicable evidence supports this specific expectation. An intentional adaptation can pass its own check.
- **Mismatch** — observed deviation. State severity, consequence, correction or blocker. A historical failure can coexist with a verified fix.
- **Needs Review** — usable evidence leaves a material judgment or trade-off open.
- **Unverified** — missing, stale or insufficient evidence. Name the missing check or capability. Never infer a pass from silence.

A simulated service can pass its explicitly scoped demo check. Keep the real service unverified. Do not average unrelated results into a score.
