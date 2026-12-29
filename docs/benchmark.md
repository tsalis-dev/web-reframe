# Web Reframe 1.2.0 compared with 1.1.0

## What was measured

Local Windows run with Node 22.21.0 and headless Edge 159.0.4402.78. The baseline came from the verified 1.1.0 repository ZIP. The paired motion tests used the same browser, viewport (800 × 500 CSS pixels), pages, wheel magnitude (120) and sample window (650 ms). Each case opened a fresh page. Browser-generated input does not establish physical trackpad or phone behavior.

| Trial | 1.1.0 | 1.2.0 |
| --- | --- | --- |
| Ordinary page | Document +120 px | Document +120 px |
| Inner panel | Document 0 px, no panel summary | Document 0 px, panel +120 px and −120 px on return |
| Vertical wheel moves a transformed layer left | Document 0 px, geometry in raw samples | Element −120 px on X, transform change flagged |
| Sticky header | Geometry in raw samples | Sticky style and stationary target during page travel |
| Wheel over embedded frame | Timed out without a report | Partial report, missing input and unknown displacement |
| Horizontal wheel request | No horizontal stimulus option | Panel +120 px on X |
| Enter a row | 1 pointer event | 6 pointer events in this run |

The command for horizontal input is new. The old helper ignored the axis option in the paired module test. On the iframe trial the new result describes a measurement gap. It cannot establish what moved inside the child page. Other checks covered a 1.2 second loader, an explicit Playwright tools folder, scroll continuity and page reset at 1280 and 390 CSS pixels, and read-only Git checks.

## Instruction footprint

| Static metric | 1.1.0 | 1.2.0 |
| --- | ---: | ---: |
| Entry point, characters | 3,795 | 2,527 |
| Entry + observe + motion, characters | 14,451 | 12,080 |
| Distinct Markdown link destinations per guide, summed | 121 | 5 |
| Markdown files reachable from implementation in two hops | 23 | 3 |
| Same walk from fidelity | 23 | 4 |
| Same walk from preview | 19 | 1 |

The walk includes its starting guide. Plain paths and routing table entries are excluded. Agents can still open other files. These numbers measure text and link structure only. They cannot predict model token use, latency or typical reading behavior.

## Host coverage

| Host | No project skill | 1.1.0 and 1.2.0 |
| --- | --- | --- |
| Codex | No matching entry in skills/list | Both repo copies enabled in isolated profiles via Codex CLI 0.180.0-alpha.5.1 |
| Claude Code | Empty project layout | Project copies verified, helper ran. Native invocation untested |
| Antigravity | Empty project layout | Project copies verified, helper ran. Native invocation untested |

The 1.2.0 installer also passed dry-run, install, verification and local-edit protection under temporary personal homes for all three hosts. These checks never submitted prompts to a model. No live comparison of responses, tokens, time to first edit or correction counts is available.

## Reproduce

Use trusted checkouts, an existing Playwright setup and a new private output directory. Set WR_CHANNEL to msedge or chrome for an installed browser. First run the [regression tests](../tests/README.md).

```sh
node tests/routes.mjs "../baseline-1.1.0"
node tests/precision.mjs "../baseline-1.1.0"
node tests/hosts.mjs "../baseline-1.1.0" "../private-host-trials"
```

The last command runs the installers and offline helper from each repository. It prepares nine isolated project layouts with the same card and reference page, plus three prompts and 27 empty observations. Use a private folder outside other projects for actual host trials.

For a native comparison, use a fresh profile without other skill copies. Serve the two local pages on loopback. Start each prompt from a fresh copy with the same permissions, model, effort and browser tools. Supply the same local page addresses to each arm. Rotate order, record discovery separately from behavior and repeat before comparing costs. Record missing counters as null. Compare outcomes against the supplied criteria within the same host and model. Keep prompts, paths and traces private. Follow the [field protocol](../tests/field.md) for participant feedback.
