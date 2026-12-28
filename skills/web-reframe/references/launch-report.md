# Optional launch tools

Answer directly by default. Skip previews when requested. Use the [offline example](../assets/launch.html) to explain one trade-off or add a Launch section to the [Project Report](project-report.md). The same module supports a small diagram, a cost lab, an offline launch walkthrough or release evidence independently. It does not inspect the project, fetch prices, deploy, schedule monitoring or collect approvals.

## Compose privately

Run from the skill folder with Node 20+ and a private existing output directory. Use fresh filenames. Replace example data and remove irrelevant sections before sharing. Everything embedded in the file is readable. Omit secrets, private URLs, account details and client records. Keep provider links in the user's private decision record and cite a dated plain-text source in the tool.

```sh
node scripts/compose-tool.mjs --extract launch /private/sample.json
node scripts/compose-tool.mjs --summary /private/review.json
node scripts/compose-tool.mjs launch /private/review.json /private/review.html
```

Create review.json with the applicable sections only. A minimal cost example follows.

```json
{
  "schema":2,"tool":"launch","lang":"en","project":"Sample","revision":"r1",
  "title":"Cost and growth","scope":"Monthly delivery","notice":"Illustrative assumptions only.",
  "launch":{"costs":{
    "currency":"credits","scenarios":["Now","Growth"],"limits":"Setup and domain excluded.",
    "plans":[{"name":"Metered","base":2,"source":"Fictional rates for comparison.",
      "terms":"Each started 5 GB adds 3 credits.",
      "meters":[{"name":"Delivery","unit":"GB","included":10,"usage":[6,12],"policy":"Bill","rate":3,"block":5}]}]
  }}
}
```

For the combined report, insert only the launch object into a schema 2 project-report for the same project, revision and scope. Check identity before copying. Keep required performance findings relevant to that release. Omit launch for a legacy report. An optional labels dictionary maps built-in strings to the reviewer language. Translate supplied content as well. Open the generated file locally, exercise relevant branches, check narrow layouts and review for sensitive details.

## Data contract

Use any nonempty subset of these sections. Use distinct names within each list. Text fields are nonblank strings up to 2,200 characters. Use a small relevant set. The [validator](../scripts/launch.mjs) rejects extra fields.

- **map** — up to eight current or proposed architectures in display order. Each has name, basis (evidence and scope), tradeoff, growth trigger, changes (migration steps as strings) and routes. Each route has name and ordered steps with title, access and detail. Preserve different directions as distinct routes, including withdrawal or failure when material. Use the [mapping guide](architecture.md).
- **costs** — shared currency, scenarios, limits and up to eight plans. Supply monthly base, source, terms and meters. Match each meter's usage array to the scenarios in order. Use comparable demand and include shared usage. Numbers are nonnegative. Use null for unknown base, usage or allowance. Stop means a hard limit, Unknown means unconfirmed excess terms. Bill needs a positive rate per started block of at least 0.000001 unit. Other policies omit rate and block. Show each plan's known subtotal and meter outcomes. For a fixed subscription with no modeled limit use a different comparison format. Never force tiered, variable or prorated pricing into this simple model. Explain exclusions and any hard spend limits per [hosting](hosting.md).
- **journey** — ordered walkthrough cards with name, action, expected, fallback and basis. Identify simulation or observation. Use the real candidate separately for runtime checks. For requested visual playback use [Fidelity Report](fidelity-report.md) evidence. No button in this tool accesses a service.
- **audit** — target, complete (boolean indicating coverage of applicable preflight requirements), checks, recovery, operation and followup. Each check has name, required (boolean), result (Pass, Fail, Pending), evidence (Verified, Simulated, Estimated, Untested), revision, freshness (Current, Affected, Stale, Superseded), proof with conditions and limits, and next. Current must match the report revision. Estimated and Untested stay Pending. Link unresolved required design or other blockers as required checks. Keep operation text factual, including uncertain attempts.

A current required failure blocks. Missing coverage gives Partial audit. A required result needs a current verified pass. The combined report also checks required performance findings. The tool cannot determine whether requirements were omitted or evidence is truthful. Review [readiness](readiness.md) separately. A passed preflight never grants authority.

Without Node or a browser, use brief text diagrams, scenario arithmetic or a short list of open checks. Keep enough evidence for the decision. Avoid optional output that will not change it.
