# Production readiness and launch experience

Start with the named release candidate, target, audience, expected visitor action and exclusions. An advice-only or audit-only request stays read-only. For a repair request, correct authorized issues and retest affected checks. Use [workflow](workflow.md) to scale depth. Inventory all applicable requirements before making a whole-release claim.

## Audit the actual deliverable

Choose relevant checks and specify the smallest observation that could disprove success.

| Area | What to verify |
| --- | --- |
| Build and routing | Inspect the actual production artifact in an isolated, compatible environment. Check root, deep link on refresh, redirects, base path, missing route, asset case and generated data. Test without a local development server masking dependencies. |
| Visitor journey | Use the launch language and real approved content. Verify mobile and desktop entry, primary action, back and recovery. Confirm destinations without sending a live message, order or payment. Label simulated boundaries. |
| Experience | Compare the [agreed design](fidelity.md), fonts, media, scroll, interaction timing and layout stability on the candidate. Recheck [performance](performance.md) on a cold path with realistic network and cache behavior. |
| Accessibility | Check keyboard and focus order, menu or dialog escape and focus return, meaningful labels and alternatives, contrast, zoom, touch targets, reduced motion and error recovery. Record what was manually checked. |
| Discovery | Match title, description, sharing image, favicon, canonical origin, language, valid links, sitemap and crawl directives to the indexing intent. Keep preview URLs out of public metadata. Search exclusion cannot protect private content. |
| Access and content | Check rights, consent where relevant, attribution, real contact details, private drafts, sample records and unintended files in the output. Check approved positive and negative access cases using isolated roles and fixtures. Keep private reports, environment values, source data and backups out of client output. |
| Services | Verify chosen runtime, persistence after redeploy, production configuration names and owner, allowed origins, login callbacks, external service mode, storage access and job limits. Check restart and retry boundaries where writes matter. |
| Operations | Confirm target, domain and certificate plan, [dated cost constraints](hosting.md), capacity, escalation owner, recovery point and [reversal procedure](release.md). Identify checks that can only run after cutover. |

Check current authoritative guidance when specific platform requirements, security, accessibility compliance or legal obligations matter. Never claim compliance from a smoke test. Do not access real private records to prove isolation.

## Rehearse only when useful

Use the closest authorized environment. A local production build, an offline walkthrough, an access-controlled remote preview and the live site provide different evidence. Check whether a push, build or preview exposes files, triggers hooks, consumes quota or writes real data before running it. Never create an external preview on a local-only request.

Walk through entry → action → destination → interruption → recovery. Include social or search appearance when material. Compare the candidate with the previous release under equivalent conditions. Use [interactive launch tools](launch-report.md) for a requested walkthrough, captures or decision aid. Skip optional previews when the user wants execution. A walkthrough cannot substitute for testing the release.

## Decide what the evidence allows

For each check record requirement, priority, target, revision, condition, outcome, evidence, limit and corrective action. Link to existing results. Preserve failures and unknowns. A failing required check blocks readiness. Missing, simulated, stale, estimated or ambiguous required evidence needs verification. A code inspection can verify file contents but cannot prove runtime behavior. Separate actual deferred post-cutover observations from preflight prerequisites.

Use [delivery states](delivery.md). Report **Launch Ready** only for a complete applicable preflight with all required conditions verified, including any cross-report blocker. Explain any optional risk and the remaining live checks. Readiness is independent of permission. When scope is partial, say which path passed. Never convert a percentage, selection or lack of findings into clearance.
