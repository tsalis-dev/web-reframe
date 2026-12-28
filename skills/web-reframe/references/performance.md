# Performance Discovery and Planning

Balance the approved experience with speed, accessibility and cost. Start during discovery. Ask what changes a decision, such as whether thousands of assets are in one public view, a private archive, or a possible future collection. Distinguish everyday use from a growth scenario. Do not require users to supply technical thresholds.

## Profile the relevant risks

| Area | Inspect | Observe |
| --- | --- | --- |
| Media | Crop, variants, priority, decode and reuse | Initial bytes, visible readiness, sharpness |
| Motion | Signature effects, overlap, interruption | Frame gaps, response and settling, reduced motion |
| Rendering | Layout, paint, mounted and retained nodes | Stable position, long tasks and growth |
| Data | Query count, paging, filter and ordering | Response, stale results, missing or repeated IDs |
| Network | Cache, latency, loss, bandwidth | Cold, return, direct route and interrupted load |
| Compute | Device work, server operations and queues | Latency distribution, failures, cancellation |
| Storage | Unique media, variants, temporary space and quota | Incremental bytes, forecast error, exhaustion |

## Hybrid Performance Budget

Set a small number of observable targets before tuning. Combine applicable existing guidance, project constraints, a baseline under matching conditions and user priorities. Identify the source of each threshold. Label provisional goals as proposals. Do not impose a generic score. Include functional boundaries such as preserving keyboard navigation or completing a retry exactly once. Distinguish Required, Preferred and Stretch. A missed stretch goal alone need not hold up a project. Never weaken a goal after seeing a miss to claim success.

Use the [budget rows](../assets/performance-budget.md) in the existing blueprint if useful. Build current safeguards, prepare for likely growth with reversible seams, defer speculative infrastructure with a trigger to revisit. Do not preemptively add paid services. Take the first working slice as a baseline on a new site.

## Compare honestly

1. Record the approved journey and tested revision. Define start and end events, device or emulation, viewport, network including latency, cache, data seed and volume, concurrency and active input. Include the exit and recovery if relevant. Use realistic assets where authorized.
2. Check matched runs before and after. Keep separate cold and warm data. Repeat noisy cases within budget and report count, statistic and spread when available. A single sample is directional. Use percentiles only for enough observations. Avoid false precision. Note missing or inconsistent comparators.
3. Separate request completion, decoded media, first visible content, largest paint, completion of an intro and first usable action. A faster download can still delay the largest paint. Check frame pacing, interaction latency, focus and layout shifts as relevant. Never infer frame rate from a screenshot, smoothness from transfer size, or field performance from a local run.
4. Apply [adaptive optimization](optimization.md) to the measured cause. Recheck the target, regressions and creative intent. Update [evidence](workflow.md) and expose any trade-off. Explain material findings in visitor language first.
