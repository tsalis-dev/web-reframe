# Modular Unified Project Report

When launch evidence is available, attach the optional [launch section](launch-report.md) to the same revision. Launch checks have their own outcome. A performance pass cannot clear a release blocker.

A combined review uses the [Project Report module](../assets/modules/project-report.js). For just a design review the [existing Fidelity Report](fidelity-report.md) still works independently. Use a short result during routine work. Generate a private report when requested or part of an agreed milestone. Never infer consent to edit, repeat a live action or launch. Translate for the reviewer. Keep the scope and status visible, the experience explorable and technical evidence one step away.

## Assemble

1. Identify the agreed budget, protected experience, tested revision, sources and missing checks. Classify evidence per claim using [workflow](workflow.md). Update only affected claims. Report the source date or revision for historical material. Never generate an artificial slow baseline. Use matching live builds if available and authorized, or a recorded sample, clearly labeled model, or metrics alone.
2. Write schema 2 JSON. Omit unused modules. For a combined report also supply a validated [schema 1](fidelity-report.md) JSON matching project and revision as the final argument or the nested fidelity object. The [composer](../scripts/compose-tool.mjs) never implicitly loads example evidence.
3. Run from the skill directory into a new file under an existing private directory. Review the summary, pending states, evidence, frame playback and narrow layout. Check that a translated label still communicates risk. See [toolkit](toolkit.md) for safe offline fallback and locale handling. Use the minimal schema below or initialize a blank file with `node scripts/compose-tool.mjs --init project-report /private/performance.json`.

```sh
node scripts/compose-tool.mjs project-report /private/performance.json /private/review.html
node scripts/compose-tool.mjs project-report /private/performance.json /private/combined.html /private/fidelity.json
```

```json
{
  "schema":2, "tool":"project-report", "project":"Sample project", "revision":"test-1", "lang":"en",
  "title":"Project Report", "scope":"Entry check", "notice":"Planning example only.",
  "summary":"A physical phone check remains open.",
  "findings":[{
    "title":"Open an item", "module":"Performance", "priority":"Required",
    "result":"Pending", "evidence":"Untested", "freshness":"Current", "revision":"test-1",
    "goal":"First item is usable before the agreed deadline.", "actual":"Awaiting a device.",
    "impact":"Visitors may have to wait.", "source":"Open item in the brief",
    "conditions":"First visit on a physical phone", "method":"No run",
    "limit":"No physical timing.", "next":"Measure the agreed journey."
  }],
  "actions":[{
    "title":"Verify mobile entry", "priority":"Important", "check":"Open an item",
    "reason":"Establish how long visitors wait.", "cost":"Use an available phone.",
    "visual":"Preserve the opening sequence."
  }]
}
```

## Contract and interpretation

- Keep all shared fields above. Optional media adds a cover. Optional labels translates exact UI strings. Use 0–120 findings, at least one finding or fidelity check, with distinct check titles across both inputs. Include the tested condition in each title when several variants exist. Use one finding per device, state or independent target. State visitor impact, what changed and adverse effects. Do not imply that every possible device was covered.
- Module is Performance, Scale or Recovery. Budget priority is Required, Preferred or Stretch. Result is Pass, Warning, Fail or Pending. Evidence is Verified (directly observed under stated conditions), Simulated, Estimated or Untested. Include method, runs or model, source, limits and conditions even for open items. Simulated results apply only to explicitly simulated targets. Keep physical coverage separately Pending. Estimates can be Warning or Pending. Untested results must be Pending without comparisons.
- Freshness is Current, Affected, Stale or Superseded. Only Current can count toward a pass and it must match the report revision. Non-current comparisons are historical, shown as Pending. Include next for any open, adverse or older result. Explain current gaps in summary. Use separate snapshots for retired requirements. The tool checks shape and consistency, not truth, completeness or authorization.
- For comparable numeric measurements include pair (two finite nonnegative numbers), unit, metric and comparison (conditions and meaning of each side). Include change and tradeoff for optimization history. For sampled replay use the matching fidelity panels. Use prose when baselines differ. Never interpret a time bar as a recording.
- Actions can be empty or up to 60. Link check by exact title. Priority is Critical, Important, Recommended or Future. Include why, effort or cost assumptions and creative impact. Selection is local to the page. A selection is a proposal. Record accepted actions in [memory](memory.md) only after actual agreement.
- The performance assessment counts supplied targets by priority. Required failure blocks. Warning or Pending on a required target needs attention. With all required passes, unresolved optional items produce Ready with recommendations. With no required targets there is no readiness claim. Include every mandatory blocker as Required, including a relevant design blocker if it affects this assessment. Fidelity verdicts stay separate. Do not infer launch approval, an overall numerical score or a platform guarantee.
