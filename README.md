<h1 align="center"><img src="docs/web-reframe-cover.png" width="100%" alt="Web Reframe"></h1>

<p align="center"><strong>Show your coding agent a website you like. Tell it what you’re building.</strong></p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#prompts-to-try">Prompts</a> ·
  <a href="docs/compatibility.md">Compatibility</a> ·
  <a href="LICENSE">MIT</a>
</p>

> “Scroll once and let go. See how the page keeps moving for a moment? That’s the part I want.”

That one sentence is enough to start. **Web Reframe** is an [Agent Skill](https://agentskills.io/specification) that helps your coding agent figure out what you like about a reference, adapt it to your project and test whether the result feels right.

Bring a link, a clip, a screenshot or just a description. Use your own language. Your references can guide the motion, the layout or a single interaction. You choose how much carries over.

## Install

[Download the repository](https://github.com/tsalis-dev/web-reframe/archive/refs/heads/main.zip), unzip it and copy the entire [`skills/web-reframe`](skills/web-reframe/) folder into your website project. If you are upgrading from 1.0, [replace the old folder](docs/install.md#upgrade-or-remove) to avoid leaving old demos behind.

| Agent | Copy into | Start with |
| --- | --- | --- |
| Codex | `.agents/skills/` | `$web-reframe` |
| Claude Code | `.claude/skills/` | `/web-reframe` |
| Google Antigravity | `.agents/skills/` | Ask “Use Web Reframe…” |

For use across projects, see [personal installation](docs/install.md#personal-installation). Open a fresh session in your project, start with the trigger above (or ask “Use Web Reframe to study this reference.”), then describe what caught your eye. Codex and Antigravity can share the same copy.

<details>
<summary>Prefer the command line?</summary>

From the repository root with Node 20+, run the command for your agent. Replace the path with your website’s project folder.

```sh
node scripts/install.mjs codex "/path/to/site"
node scripts/install.mjs claude "/path/to/site"
node scripts/install.mjs antigravity "/path/to/site"
```

The installer works offline. Add `--dry-run` to preview the destination or `--check` to verify an existing copy. It leaves local edits untouched.

[Installation guide](docs/install.md) · [Versioned downloads](https://github.com/tsalis-dev/web-reframe/releases)

</details>

## How it works

Take that single scroll step.

1. **Observe.** With browser access, the agent scrolls one notch, waits, then reverses direction. It checks what keeps moving and how quickly the page responds to new input. If all it has is a screenshot, timing stays an open question.
2. **Adapt.** A long photo essay might benefit from a gentle glide. A short list of departure times might need a quicker stop. The agent asks about the visitor’s task when the answer would change the design.
3. **Choose.** Try a small interactive comparison if the difference is hard to describe. Already know what you want? Delegate the details and skip the preview.
4. **Build and verify.** Once you approve the build, the agent implements the interaction and repeats the original check. It reports what it tested, what changed and what still needs a real device.

The design direction comes from your content, audience and choices. The review tools start empty. Your agent creates the page and its controls for this project.

## Prompts to try

**When you can point to it but can’t name it**

> I like what happens when I move between titles on this page. Watch it closely and explain it in plain language. No code yet.

**When you like different things about two sites**

> Take the navigation idea from the first link and the pace of the second. My visitors mostly use phones. Let me try two ways to combine them.

**When the site already exists**

> Keep my layout. When I close a photo, return me to the same spot in the gallery. Test it with the keyboard and on a narrow screen.

**When you’re ready to launch**

> Check what needs to stay online when my laptop is off. Compare the costs and tell me what still needs testing. Don’t publish anything.

## What changed in 1.2

A stationary page can still contain a moving gallery. The optional browser helper now follows nested panels, horizontal motion and a selected element separately. Try a small change in your existing component or compare directions offline. [See the paired tests and their limits](docs/benchmark.md).

## What you need

The core skill is Markdown. You can start without Node or Playwright. Live interaction tests need browser access. The agent checks available tools and asks before installing anything.

For longer projects, the agent can keep decisions in an existing brief or a private `.web-reframe/project.md` with your permission. Keep notes, captures and reports out of public builds.

[Read the skill](skills/web-reframe/SKILL.md) · [Explore optional tools](docs/examples.md) · [Contribute](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md)
