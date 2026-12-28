# Web Reframe

**Turn a website you like into an original site you can describe, build and test.**

An [Agent Skill](https://agentskills.io/specification) for Codex, Claude Code and Google Antigravity. Bring a URL, screenshot, clip or a description in your own words. The agent helps you identify the interaction you like, translate it to your audience and check that it survives the build.

[Install](docs/install.md) · [Try the examples](docs/examples.md) · [Test coverage](docs/compatibility.md) · [Changelog](CHANGELOG.md) · [MIT](LICENSE)

> I like how a photo fades in when I point at a project. My visitors use phones. Adapt that feeling to a ceramics catalog. Give me one idea in plain English, then wait.

![Three directions for Sela, a fictional coffee catalog](docs/direction-lab.png)

## Get started

1. Download and extract the repository, or use the standalone skill ZIP from a release.
2. Copy the entire [skills/web-reframe](skills/web-reframe/) folder into your **website project** at the path below. With the standalone ZIP, use its top-level `web-reframe` folder.
3. Start a fresh session in that project. Invoke the skill and describe what you want. You can speak your own language.

| Agent | Destination in the project | Invoke |
| --- | --- | --- |
| Codex | `.agents/skills/web-reframe/` | `$web-reframe` |
| Claude Code | `.claude/skills/web-reframe/` | `/web-reframe` |
| Google Antigravity | `.agents/skills/web-reframe/` | `/web-reframe` |

Prefer a command? From the extracted repository with Node 20+, run one of these with your own project path.

```sh
node scripts/install.mjs codex "/path/to/site"
node scripts/install.mjs claude "/path/to/site"
node scripts/install.mjs antigravity "/path/to/site"
```

The installer works offline and leaves existing copies intact. Codex and Antigravity can share a copy. See [installation, verification and updates](docs/install.md) for details. [Compatibility](docs/compatibility.md) distinguishes native discovery tests from folder checks.

## Choose your starting point

| You want to… | Ask your agent |
| --- | --- |
| Understand a reference | “Look at this page. What keeps moving after one wheel step? Describe what you actually saw.” |
| Compare ideas | “Show two ways to browse classes on a phone. Let me try both before we build.” |
| Get a working site | “Pick the details and build the agreed local version. Skip previews. Keep the gallery position when I go back.” |
| Continue | “Check the current files against our saved decisions and resume the gallery.” |
| Check the result | “Compare the build with the brief. Test keyboard and touch. Tell me which checks are still open.” |
| Plan a launch | “Can I host this at zero cost? Check the dependencies and explain the trade-offs. No account changes.” |

The agent can record decisions in an existing brief or private `.web-reframe/project.md` when allowed. Keep those files out of public exports. The skill has no background service or automatic sync. Browser access, execution and permissions depend on the host. It asks before new setup and can work from descriptions when a browser is unavailable.

## Try it without an agent

After extracting the ZIP, open [Direction Lab](skills/web-reframe/assets/direction-lab.html) in a browser. Compare ways to find a fruity coffee and export your choice. Open [Project Report](skills/web-reframe/assets/project-report.html) to explore recorded observations, performance, recovery and a fictional launch. These files run locally. GitHub's file viewer shows the source.

![Sela report with recorded observations and pending checks](docs/project-report.png)

[More examples](docs/examples.md) · [How to contribute](CONTRIBUTING.md) · [Report a problem safely](SECURITY.md)

Released under the [MIT License](LICENSE). The example brand and products are fictional. Supply content you have permission to use for your own projects.
