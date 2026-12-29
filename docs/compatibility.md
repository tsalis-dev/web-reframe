# Compatibility and evidence

Web Reframe follows the [Agent Skills format](https://agentskills.io/specification). The same folder contains all instructions, English defaults, templates and optional helpers. The installation targets come from the [Codex](https://learn.chatgpt.com/docs/build-skills), [Claude Code](https://code.claude.com/docs/en/skills) and [Antigravity](https://antigravity.google/docs/skills/) documentation.

| Environment | Previous host checks (1.0.0) | Still open |
| --- | --- | --- |
| Codex | The local Codex app server listed the installed skill as enabled at repository scope in an isolated trusted project. Independent agent exercises used the skill files directly. | Other app versions and remote sessions |
| Claude Code | Project folder installation, integrity and local helpers | Native discovery, invocation and end-to-end behavior |
| Google Antigravity | Project folder installation, integrity and shared Codex path | Native discovery, invocation and end-to-end behavior |
| Other hosts | Portable Markdown with relative links | Discovery, permissions, shell, browser and persistence vary |

A folder test only checks the files. Directly reading an installed copy from a different agent cannot establish native host behavior.

## Evidence from use

- Earlier iterations were informed by hands-on feedback during a photography portfolio build. Examples include the difference between a wheel step and the motion after release, touch alternatives to hover, and separating public selections from an unpublished library. No client files are distributed.
- For 1.0.0 a fresh Codex exercise received a novice description in Indonesian without a URL. The response offered a touch interaction, explained momentum in everyday terms and asked one consequential question. No project files were created.
- A separate Codex exercise created a local rehearsal-room chooser before its session was interrupted. A separate browser check verified all three capacities, keyboard selection, touch emulation, replacement, reload and removal at representative widths. The exercise used an isolated project outside the package.

These exercises complement the [automated tests](../tests/README.md). They do not measure adoption, native compatibility across every host or physical phone behavior. Use the [field exercise](../tests/field.md) to collect new human feedback. No independent human cohort was enrolled for this release.

## 1.1.0 checks

A fresh project copy was tested without access to bundled demonstrations. Its empty templates contain no example screenshots or visitor theme. The tests exercise custom controls, motion overrides, reduced motion, user-supplied media and missing inputs. The standalone reports still require project evidence. Prior host coverage above remains scoped to the release tested.

## 1.2.0 coverage

See the [paired benchmark](benchmark.md) for local browser measurements, host installation scope and outstanding native model checks. Pin the tested version when comparing releases.

## Context size

The entry point went from 1,031 whitespace-delimited words in 0.9.0 to 401 in 1.0.0. In 1.1.0 only reusable HTML shells ship with the skill, and browser tests build disposable outputs from isolated fixtures. In 1.2.0 the entry point uses a compact routing table (2,527 characters) and guide cross-links dropped from 121 to 5, with template and script references kept as plain paths. For example, a text-only consultation can skip the browser, reporting and deployment guides. Actual token use depends on the model, host, project evidence and follow-up conversation.
