<p align="center">
  <img src="docs/hero.png" width="100%" alt="Web Reframe — From a reference to a site of your own.">
</p>

<p align="center">
  <a href="https://github.com/tsalis-dev/web-reframe/actions/workflows/verify.yml"><img alt="Verification" src="https://github.com/tsalis-dev/web-reframe/actions/workflows/verify.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/tsalis-dev/web-reframe/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/tsalis-dev/web-reframe?color=6445ed&amp;label=release"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-187561"></a>
</p>

<p align="center">
  <strong><a href="https://github.com/tsalis-dev/web-reframe/releases/download/v1.0.0/web-reframe-skill-1.0.0.zip">Download the skill</a></strong> &nbsp;·&nbsp;
  <a href="#install">Install</a> &nbsp;·&nbsp;
  <a href="#try-it-without-an-agent">Try the demo</a> &nbsp;·&nbsp;
  <a href="docs/compatibility.md">Tested environments</a>
</p>

## “I want it to feel like this.”

Maybe the photo glides into place when you hover over a title. Maybe the page keeps moving for a moment after you stop scrolling. You know which part you like, even if you have no idea what to call it.

**Web Reframe** is an [Agent Skill](https://agentskills.io/specification) that helps you describe that moment, adapt it to your visitors and check it in a working website. Start with a link, a clip, a screenshot or your own words. Use whatever language feels natural.

> I love how this gallery reveals a photo when I point at a name. I make ceramics and most of my visitors use phones. Show me two ways to get that feeling on a small screen. Wait before building the site.

With browser access, the agent can try the hover, switch items quickly and watch what happens when the pointer leaves. On a phone, you might compare **tapping a title** with **revealing each piece as it scrolls into view**. A still image alone leaves the timing open.

## One brief, three directions

In the bundled coffee demo, the task is simple. **Help someone find a fruity coffee.** Each direction gets them to the same bag of Kintamani in a different way.

| Origin story | Shop shelf | Flavor finder |
| :--- | :--- | :--- |
| [![Origin story showing Kintamani](docs/story.png)](docs/story.png) | [![Browse the coffee shelf](docs/shelf.png)](docs/shelf.png) | [![Choose Fruit to find Kintamani](docs/finder.png)](docs/finder.png) |
| Discover one region at a time. | Compare neighboring bags. | Start with a taste you love. |

Keep the shelf layout, borrow the colors from the story and slow down the transition. The **Direction Lab** lets you try that combination before committing to it. If you already know what you want, skip the previews and ask for a build.

## Install

1. [Download the skill ZIP](https://github.com/tsalis-dev/web-reframe/releases/download/v1.0.0/web-reframe-skill-1.0.0.zip) and extract it.
2. Copy the entire `web-reframe` folder into your website project. Check the final path below.
3. Start a fresh session in the project and invoke the skill.

| Agent | File in your website project | Invoke |
| --- | --- | --- |
| Codex | `.agents/skills/web-reframe/SKILL.md` | `$web-reframe` |
| Claude Code | `.claude/skills/web-reframe/SKILL.md` | `/web-reframe` |
| Google Antigravity | `.agents/skills/web-reframe/SKILL.md` | `/web-reframe` |

Codex and Antigravity share a project path. The core instructions work without Node or Playwright. [See what has been tested in each host](docs/compatibility.md).

<details>
<summary><strong>Install from the repository with Node 20+</strong></summary>

Clone this repository or extract the [full release ZIP](https://github.com/tsalis-dev/web-reframe/releases/download/v1.0.0/web-reframe-repository-1.0.0.zip). From its root, run the command for your agent with your own project path.

```sh
node scripts/install.mjs codex "/path/to/site"
node scripts/install.mjs claude "/path/to/site"
node scripts/install.mjs antigravity "/path/to/site"
```

Add `--dry-run` to preview the destination or `--check` to verify an existing copy. The installer works offline and refuses to overwrite local edits. See [updates and troubleshooting](docs/install.md).

</details>

## Try it without an agent

Open `assets/direction-lab.html` inside the extracted skill folder in a browser. No server, sign-in or API key is needed.

1. Choose **Flavor finder → Fruit** and explore the coffee.
2. Open **Mix styles**. Lock the layout, change the motion and compare the tempo settings.
3. Try the phone width. Choose **Save direction → View brief** and download the choices for a later session.

[![Sela Direction Lab with layout, color, type, motion and tempo controls](docs/direction-lab.png)](docs/examples.md)

[Explore all offline examples](docs/examples.md) · [Make a comparison for your project](skills/web-reframe/references/lab.md)

## From the first idea to launch

| When you want to… | Try asking |
| --- | --- |
| Understand the motion | “Watch one scroll step, wait, then reverse. Tell me what you could actually see.” |
| Build with fewer interruptions | “Pick the details and build locally. Skip previews. Ask me only if the decision changes the visitor experience.” |
| Pick up where you left off | “Check the files against our saved decisions. Continue the gallery and keep the scroll position when I close a photo.” |
| Test with more content | “Try the gallery with 1,500 fictional items. How does it behave on a slow connection?” |
| Check the work | “Compare the result with the approved direction. Show what passed and what still needs a real phone.” |
| Plan a launch | “Can this stay online when my laptop is off? Compare options with a zero-spend limit. No account changes.” |

<details>
<summary><strong>Inside the Project Report</strong></summary>

Open `assets/project-report.html` in the extracted skill. Inspect the recorded interaction under **Fidelity**, compare timings under **Performance**, then try **Launch → Cost & growth**. The demo keeps observed results separate from simulations and fictional prices.

![Example of a pending physical phone check in the Project Report](docs/project-report.png)

[Report guide](skills/web-reframe/references/project-report.md) · [Launch guide](skills/web-reframe/references/launch-report.md)

</details>

## What stays under your control

- **Original work.** Adapt the interaction to your own content, audience and visual identity. Use assets you have permission to share.
- **Tools and access.** The agent checks available tools and asks before new setup. A design selection gives no permission to spend or publish.
- **Project memory.** When allowed, decisions stay in an existing brief or private `.web-reframe/project.md`. Keep notes, captures and generated reports outside public exports. There is no background sync.

---

[Contribute](CONTRIBUTING.md) · [Share a field test](tests/field.md) · [Security](SECURITY.md) · [Release notes](CHANGELOG.md) · [MIT License](LICENSE)

[Logo SVG](skills/web-reframe/assets/web-reframe.svg) · [Logo PNG](skills/web-reframe/assets/web-reframe.png)
