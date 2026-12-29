# Adaptive Implementation

For one reversible fix, use the current component and test the changed behavior and its neighbors. Stop there. For unusual scroll, hover or transitions, consult only the matching section in [Frontend and motion craft](craft.md).

## Plan at the scale of the change

For costly media, growing data or persistent writes, use the performance plan and recovery before the critical slice. Preserve baseline evidence. Apply optimization during implementation. After changes update only affected evidence per workflow.

Inspect project conventions, work in progress, scope, available tools and the selected blueprint. Respect review-only and preview-only boundaries. Resolve approval for the actual build before production edits. Prefer existing dependencies. Follow setup permissions before changing the environment.

Estimate risk from interacting features, unusual motion, integrations, private data, failure costs and uncertainty. Even one page can be complex. Keep the plan internal unless useful.

| Work | Minimum useful approach |
| --- | --- |
| Small reversible change | Check the affected rule, implement in place, test the interaction and nearest regression. |
| Several related pages | Reuse shared foundations, complete a visitor journey, extend components and test the connections. |
| Complex motion, services or operator workflows | Resolve high-risk dependencies early. Separate visitor and operator journeys, use safe fixtures and checkpoint independently verifiable slices. |

## Critical Experience First

Combine or skip phases that add no value. The goal is the full authorized flow.

1. **Foundation.** Build just enough shared typography, color, layout, responsive media, navigation, state and motion behavior for a working path. Preserve project conventions and existing user work. Avoid speculative architecture.
2. **Critical experience.** Pick the visitor outcome whose failure would undermine the site or cause the most rework. Implement a complete, small path first. For a class studio, select a time, inspect a class and return with the choice intact. For a store, reach a safe checkout boundary. Use labeled local substitutes for unavailable services.
3. **Verify before expanding.** Exercise the defining input, interruption, return and alternative input against the accepted preview. Fix deviations within scope. Use [review checkpoints](involvement.md#review-checkpoints) for real decisions. Keep working independently where possible.
4. **Extend and integrate.** Build remaining features in dependency order, checking affected paths as they land. Check slow media, empty results, failed requests, retry, resize, keyboard, browser back and interactions during transitions where relevant. For a long operation preserve safe progress, check prior completion before retry and prevent duplicate effects. Stop retrying a known permanent failure. Never change content quality or external state beyond authority.
5. **Finish.** Check the complete flow with fidelity verification. Keep private evidence, previews, reports and fixtures outside production. Apply the milestone definition of done.

## Implementation checkpoints

For work spanning phases or interruptions, patch one concise checkpoint in project memory. Keep completed, in progress, remaining, tested revision and results, pending checks, blocker, next authorized action and permission limits. Update on meaningful transitions, decisions or blockers. No per-command diary. This never forces a review pause.

On “continue”, verify the actual files, state and test evidence. Reconcile partial writes, newer changes or a stale checkpoint. Do not repeat an external operation on faith. Continue the earliest unresolved dependency in scope. When persistence is unavailable, use session context and give a compact portable handoff if needed.

## Change impact analysis

1. Separate an implementation miss from a changed preference. Fix the former against the existing decision. For the latter identify the changed expectation, section, devices and superseded rule.
2. Trace affected components, shared styles, data, navigation, accessibility, performance and tests. A local change should remain local. A shared motion engine can affect every page. Preserve unrelated work and locks.
3. Resolve only material conflicts. Record the accepted change in one place and mark affected prior evidence stale. Implement within scope, rerun the changed action and dependent regressions. Update the checkpoint with actual results.
4. Example — “White background only in Gallery” affects Gallery contrast, overlaid navigation, image edges and transitions in and out. Check the shared header elsewhere. Leave the global palette and admin workflow intact.
