# Modular Hybrid Templates

Show a Lab on request, for an unresolved experience choice, or when a visible trade-off affects the decision. A small project rarely needs all four. The composer uses one shared shell and only the modules needed for the requested task. The resulting HTML opens offline. Nothing in it connects to accounts, sends results, or tests the user's site.

| Question | Module and controls | What it establishes |
| --- | --- | --- |
| Which detail can wait? | [Adaptive Quality](../assets/modules/quality.js) · network, viewport, tier, detail crop, compare | Compare visual variants and model ideal transfer time. No measured network or encoding quality. |
| What happens as a collection grows? | [Scalability Lab](../assets/modules/scalability.js) · gallery or wrapping strip, position, counts, windowing, repeated content, transfer tier | Median DOM rebuild and forced layout in this browser, including nearby preview work. Bytes are projections. No server, paint, memory limit or real collection test. |
| What if someone acts before everything loads? | [Real-World Simulation Lab](../assets/modules/real-world.js) · cache, journey, network, disconnect, takeover and strategy | Two modeled queues receive one path. Preview availability includes small variants. Switching strategy changes the visible queue. No actual throttling, CPU or device measurements. |
| Can the user recover? | [Recovery Lab](../assets/modules/recovery.js) · operator and visitor faults, manual and adaptive policies | Compare messages, recovery choices and modeled state. Blind replay is an intentional counterexample. No real writes, durable reload, authentication or deletion. |

## Compose one private output

Run from the skill directory with Node 20+ and new output names. Use a private directory that already exists. The [composer](../scripts/compose-tool.mjs) uses built-ins. It does not launch a browser. For deployment decisions, use the optional [launch module](launch-report.md). Switch the tool name to quality, scalability, real-world, recovery or project-report. Use [report instructions](project-report.md) for report data.

```sh
node scripts/compose-tool.mjs --init scalability /private/adapted.json
node scripts/compose-tool.mjs scalability /private/adapted.json /private/collection.html
```

Write the adapted input from the actual question and approved content. The optional first command writes an empty schema. Fill it before the second command. The older --extract spelling now also returns a blank starter. A minimal structural input follows.

```json
{
  "schema":2, "tool":"scalability", "project":"Sample project", "title":"Scale trial", "lang":"en",
  "scope":"Synthetic items", "notice":"Illustrative items. Local layout test only.",
  "layouts":["Grid","Strip"], "count":500, "sizes":[30,500,1500],
  "media":[
    {"name":"Item A","kb":[21,90,290]},
    {"name":"Item B","kb":[26,70,260]},
    {"name":"Item C","kb":[30,95,380]}
  ]
}
```

- Tool and schema must match. Use a valid locale for lang. Supply reviewer-language content and optional labels, an exact English UI string to translation dictionary, such as `{"Measure both":"Uji dua mode","Phone":"HP"}`. Localize remaining labels in a private copy as necessary. Site language is independent. Preserve enum keys, units and evidence meaning. Check controls in every selected language.
- Labs require 3–40 media records. Each kb triple represents positive decimal kB from low to high quality. To show actual work include images on each item, three embedded PNG, JPEG or WebP data URLs in matching order. Supply measured sizes or label assumptions. Without media, the sample is a labeled placeholder. Limit claims to structure and estimates. Visual quality comparisons require actual image variants. Use a small permitted sample and remove sensitive metadata first. Maximum 6 million characters per image, under 32 MiB combined JSON. No external URLs or code in media.
- Quality uses just the shared fields and media. Scalability and real-world add two layout names (grid then continuous strip), integer count and up to 12 sizes including count, each 30–10000. Recovery adds two layout names (operator then visitor), count and collection, without sizes.
- For another interaction such as a long table, adapt the relevant module in an isolated trusted copy of the skill. Use the [shell](../assets/templates/frame.html), [controls](../assets/shared/controls.js), [styles](../assets/shared/interface.css) and where useful [collection adapter](../assets/shared/collection.js). The composer inlines just one [module](../assets/modules/) and its required pieces. Never execute supplied data as code. Update control semantics, keyboard, recovery and evidence limits along with visuals. No need to read generated images into agent context.
- With no Node, use the standalone example as a demonstration or replace only the config JSON with a trusted serializer in a private copy. Escape literal less-than signs as `\u003c` in serialized JSON. If safe composition is unavailable, use a short storyboard. Inspect desktop and narrow screens, keyboard, touch alternatives, reduced motion and network isolation when supported. Keep private inputs, outputs and screenshots outside shared repositories.
