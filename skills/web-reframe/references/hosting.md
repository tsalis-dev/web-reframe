# Hosting, services and cost growth

Use Adaptive Launch Intelligence to choose the simplest arrangement that preserves the agreed experience, operator routine, ownership and budget. Start with the [affected paths](architecture.md). If the user has picked a provider, check fit there first. If asked for a general strategy, stay provider neutral.

## Compare feasible options

1. Eliminate incompatible options before comparing price. Check output type, runtime and native modules, write persistence, job limits, uploads, region, database access, identity callbacks, preview separation, domain control and required backup or export. Include existing infrastructure when available. A static plan cannot serve an unexported server route.
2. For actual providers verify current official documentation, pricing and terms. Attach direct source links, check date, plan, billing period, currency, region and relevant eligibility to each material claim. Check commercial use, account-wide quotas, trials, card requirements, minimum spend, resets, suspension, automatic overages, support and exit. Check registration, transfer and renewal separately. A bundled address and an owned domain have different consequences. If terms conflict or research is unavailable, mark unknowns and give a conditional shortlist. Never invent a free allowance.
3. Compare viable candidates under the same workload, including maintenance, migration, creative fidelity, location, growth, recovery and lock-in. Distinguish mandatory constraints from preferences. Recommend one with a reason, the main compromise, an alternative if a constraint changes and a concrete signal to revisit. Avoid a directory of services or arbitrary scores. No vendor sign-up, purchase or provisioning during comparison.

## Model the bill

Use comparable periods and units. Show measured inputs, estimates and missing meters separately. Derive scenarios from current usage, expected adoption, a plausible growth point and a peak event when relevant. A short peak can break concurrency limits even when monthly totals fit. Include shared account usage exactly once.

- Storage = retained originals hosted here + unique variants + database + backups + retained versions. Track temporary processing headroom separately. Apply the vendor's average or end-of-period rule. Don't count a private source elsewhere as served bytes.
- Delivery = visits × transferred bytes per journey after browser reuse. Include repeated visits, image variants, downloads and bots if relevant. Model origin misses separately from edge delivery. Count both only when independently billed.
- Include applicable requests, build minutes, compute time, seats, transforms, email, monitoring and other minimums. Distinguish monthly baseline, one-time migration, first term and renewal. State taxes, exchange-rate assumptions and excluded services. A missing price is unknown.
- For a simple meter, remaining allowance = max(0, included − usage). Bill excess in the published increments, rounded up for indivisible blocks. Show hard stops, slowdown and unknown behavior separately from billable growth. Model complex tiers separately from simple linear meters. Never label a partial subtotal a total.
- With a zero-spend requirement flag automatic charges, expiring credits and unknown enforcement even if the modeled subtotal is zero. An alert alone cannot enforce a cap. Show which limit would break first, an early action tied to measured growth or lead time, and the impact of doing nothing.

Example with fictional rates — 2,000 visits × 6 MB is 12 GB decimal. With 10 GB included and 3 units per started 5 GB, the extra charge is 3 units. A hard cap at 10 GB instead leaves demand unserved. The same inputs imply different recommendations.

Use the optional [cost lab](launch-report.md) for scenario exploration. Keep source links in the private decision record when a report is sanitized. Refresh changed terms before commitment. Pass the chosen constraints and remaining uncertainties to [readiness](readiness.md). A recommendation grants no authority to spend.
