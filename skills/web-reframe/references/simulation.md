# Scalability Intelligence and Real-World Simulation

Assess growth in content count and weight, data queries, users, concurrent work, storage, features and operator effort. Choose the dominant dimensions. Plan Current (observed), Expected (near-term), Growth (credible next boundary) and Stress (a bounded failure probe). Do not require four runs or extrapolate a server limit from a UI test.

## Hybrid Simulation Toolkit

1. Start with one real or representative baseline. Set limits for duration, entries, memory, temporary disk, workers and retries. Use an isolated local fixture and disposable storage. Stop on unexpected external traffic, resource pressure, an integrity discrepancy or the agreed cap. No unapproved setup, external load, production changes or real purchases.
2. Use structural records for navigation and rendering, permitted media variants for bytes and decoding, actions for behavior and injected faults for edge cases. Match aspect ratios, long text, outliers, missing entries, ordering, duplicates and group sizes where relevant. Protect originals. Use synthetic labels instead of actual customer records. Exclude tokens, private URLs and metadata. Keep temporary fixtures and captures out of exports. Clean up only the known disposable work you created.
3. Run the [generator](../scripts/simulate.mjs) with Node 20+ from the skill directory, for example `node scripts/simulate.mjs catalog 1500 42 private-fixture.json`. Choose catalog, portfolio, dashboard or store. Use 1–10000 records and an integer seed from 1 to 2147483646. Use a fresh private filename. The manifest includes a predictable prefix, content keys, estimated sizes, aspect ratios and occasional faults. Inspect the compact stdout summary, not the full fixture. No media files are produced.
4. Adapt only at the test boundary. For instance feed records to a temporary list provider, use id for navigation, contentKey for intentional reuse and fault for a fake failed response. Map size to delay only for a model. Never claim a check that the adapter did not execute. Compare the same fixture, order, crop, action and environment before and after. Keep actual, synthetic and projected results separate.
5. Measure startup, active nodes, retained memory when observable, navigation accuracy, stable input, queue depth and recovery as relevant. For long sessions compare equivalent idle points after repeated cycles. A loop is not proof of real elapsed endurance. An emulated device does not establish GPU, thermal or physical touch behavior. A projected storage total is not verified capacity.

Use the [offline labs](toolkit.md) when the user needs to feel a difference. Adapt the stage to project features. Skip large simulations for a simple page.

## Hybrid Adaptive Simulation

Choose scenarios by visitor consequence and uncertainty. Test an early critical path, target affected features, widen at milestones, verify required conditions before handoff and repeat impacted runs after changes. Cover these axes selectively.

- **Device** — wide and narrow, input and pixel ratio, CPU pressure if supported. Real hardware separately.
- **Network** — latency and throughput, stable fast, slow, transitions, offline and reconnect. Interrupt a pending action and confirm the current selection wins.
- **Behavior** — explorer, impatient input before readiness, fast reversal, repeated open and close, background return, sustained operator use.
- **Entry** — cold, warm, partially cached, deep link, interrupted load and restored tab. Verify access changes invalidate cached private content.
- **Long session** — sample memory, listeners, active nodes and frame gaps over repeated travel and idle return.
- **Combined** — after single-axis checks, pair the riskiest realistic factors. Avoid a full Cartesian product. Record omissions.

For storage estimate per cohort using applicable historical data, actual bytes where known, distinct new files, all variants and peak temporary space. Show assumptions, limited history and outliers. Track absolute error relative to measured additional bytes, using byte difference when the actual total is zero. Do not claim independent accuracy from the same albums used to tune the estimate.
