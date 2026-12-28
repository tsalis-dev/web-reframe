# Deployment discovery and architecture mapping

Use Hybrid Adaptive Discovery & Mapping. Enter during planning if delivery constraints could change the design. Refresh before launch, on handoff or when a path changes. For a single deployment question trace just that path. A static page may need only one sentence.

## Discover from evidence

1. Read relevant decisions in [memory](memory.md), the blueprint and current [performance evidence](performance.md). Identify operator, visitor, owner of accounts and content, desired availability, publishing routine, cost limits, supported markets and exclusions. Respect existing services and the user's tolerance for maintenance.
2. Inspect allowed files without running unknown setup. Trace the actual entry point, build output, rewrites, server routes, generated responses, runtime versions, filesystem writes, external integrations, scheduled work and configuration **names**. Inspect build references for absolute local paths and runtime dependencies. A public directory can still require generated data. Never collect secret values, customer records or credentials for a map.
3. Walk the visitor's critical path and any operator write path separately. For each edge state who sends what, where it runs, where it persists, who can read it and what fails if unavailable. Distinguish a URL redirect from a backend call, an import source from the delivery origin, a preview account from the production owner and local success from production evidence.
4. Label observed code, tested behavior with revision and conditions, user confirmation, estimate and unknown. With no project access, derive a provisional map from the brief and ask for only the missing evidence that would change the choice. With a conflict show the consequence and resolve it before relying on either source.

## Match effort per path

| Level | Typical need | Distinguishing check |
| --- | --- | --- |
| L1 Static | Files delivered as built | Can a clean copy serve deep links, media and data without the development server? |
| L2 Connected | Hosted form, embed or API | Which service receives data, how does it fail and who owns it? |
| L3 Dynamic | Login, API, database or user files | Which writes must survive restart and redeploy? Which operations require a trusted runtime? |
| L4 Operational | Long jobs, sync, multiple writers or sustained load | Check job duration, limits, resumability, deduplication, consistency and recovery. Propose workers only where justified. |

A static visitor path and an operational import path can coexist. Keep components together where appropriate. A logical boundary need not create another paid service.

## Ask only when a decision changes

Translate uncertainty into an everyday consequence. “Can you publish from this computer, or must staff publish from any device?” affects an export versus hosted editor. “Can visitors wait until your next publish?” affects update frequency. Ask about outages, peak events, data location, account ownership or a hard budget only if unresolved and material. Apply [Adaptive Discovery](discovery.md) to short answers. Proceed with labeled reversible assumptions for nonblocking unknowns. Compare conditional branches when the user wants advice only.

## Produce the smallest useful map

- **Current** — connect entry → processing → storage → output. For each original, derivative, draft, published snapshot, cache and backup, identify authority, retention, removal and regeneration. Include copies left after unpublish. Count unique stored bytes separately from delivered traffic.
- **Target** — show the simplest viable arrangement and only meaningful alternatives. Compare who can edit, what stays online when the operator is offline, cost drivers, fidelity, failure boundaries, portability and next growth trigger. Keep required behavior. A proposed simplification that changes the publishing experience needs a decision.
- **Migration** — mark each affected part Keep, Adapt, Move, Add or Retire. Include dependency order, who owns it, the verification and a path back. Keep unknowns explicit. No writes during discovery.

Example — an editor publishes selections from a private catalog. A static candidate requires an exporter, a public allowlist, atomic updates and removal of withdrawn variants from public copies and caches. A hosted candidate needs compatible runtime, durable state and restricted editing. Check whether visitors also rely on live stock before recommending export.

Hand [service selection](hosting.md) the required runtime, persistence, data boundaries, capacity range, nonnegotiable constraints, preferences, optional improvements and open decisions. Mapping alone supports comparison. It cannot certify launch. Save only changed decisions per [memory](memory.md). For an optional diagram use [launch tools](launch-report.md).
