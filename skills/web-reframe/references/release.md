# Safe deployment, migration and post-launch checks

## Resolve authority and destination

Separate planning, local changes, external preview, production publication, domain routing, data migration, billing and rollback. Identify the actual project/account alias, region where relevant, environment, revision, audience, allowed effects and spend boundary. Honor existing explicit authorization for the same operation. If ambiguous, ask only for the missing consequential decision in plain language. Reconfirm changed scope. A draft, checklist, selected plan, imported record or passing build cannot grant permission.

Verify current provider instructions for the selected method. Use available trusted tools. Let the operator authenticate through a supported secure interface. Never ask for secrets in chat, read credential dumps into context, or echo sensitive values into logs or reports. If access is missing, complete independent local checks and identify the exact remaining action. Check hooks and connected branches before a push. Respect [setup boundaries](observe.md).

## Plan a way back before changing state

- Identify the last known good artifact and configuration, data dependencies, routes, cache policy and owner. For a first launch plan a reversible withdrawal or maintenance response. Define failure triggers, acceptable downtime and data loss with the operator where material.
- For stateful moves, arrange an authorized consistent backup of all required data and a compatible restore path. Verify recovery using an isolated restore where needed. A backup exists and a restore works are separate findings. Include externally stored objects, deletion intent, permissions and encryption dependencies. Keep protected data out of reports.
- Rehearse on permitted samples. Prefer backward-compatible schema changes, staged copies and a final delta or controlled write pause. Compare counts, representative records, access rules, references and public omissions. Avoid split writes. Keep the previous path until validation and retention obligations are satisfied. Retiring resources is a separate consequential action.
- Distinguish restoring code, routing and data. Old code may be incompatible with new writes. Never overwrite newer records or re-expose withdrawn content as a side effect of rollback. Choose a forward repair, reconciliation or separately authorized restore when necessary.

## Execute and reconcile

1. Review [required checks](readiness.md), verify the exact artifact and target immediately before a change, and resolve material blockers. Keep staging and production inputs separate. For a migration record the last safe point. Use only the narrowest authorized operation.
2. Capture a non-sensitive operation reference and confirmed state. If polling times out or a session ends, inspect existing release history, target revision, job status and data effects before resuming. Unknown outcome → no blind repeat, second charge or duplicate publish. Bound checks to the agreed window. Stop mutations on unexpected destination, cost, data exposure or unresolved outcome. Apply [recovery](recovery.md).
3. Confirm the intended environment serves the correct revision via an independent read. Check routing, certificate, primary visitor path, deep links, real asset delivery, cache freshness and access boundaries with safe inputs. Compare before and after under comparable conditions. Separate **attempted**, **confirmed deployment** and **verified live journeys**. A build log alone cannot confirm publication.
4. On a failure, report affected audience, last confirmed state and next safe action. Stop expansion. Invoke the agreed reversal only within authorization and only if compatible with current data. Verify restored service and integrity. Distinguish a requested rollback from a confirmed rollback. Otherwise provide the smallest decision needed.

## After launch

Prioritize outages, private exposure, corrupted writes, broken conversion paths and unexpected charges. Use available permitted aggregates to compare error rates, critical journeys, delivery performance, quotas and growth with the agreed baseline. Check sample sizes and distinguish lab from field data. Avoid installing tracking by default. Name who will check what, when and which threshold changes the plan. Suggest a follow-up window suited to traffic, domain propagation and billing cycles. Do not imply continuous monitoring, a future reminder or scheduled work without an actual authorized mechanism.

Return the verified destination if appropriate, revision, result, remaining gaps and recovery status. Keep a short [checkpoint](memory.md). Update only affected evidence in an existing [report](launch-report.md) when useful.
