# Install Web Reframe

A browser and Node are optional for the core instructions. Use a trusted package. A skill can contain executable code. Review it before running helpers.

## Manual installation

1. Open your website's project folder. Create its skill directory if missing. Use the table below for project-local installs.
2. Copy the **folder containing SKILL.md** with its license, references, assets, scripts and metadata. In the repository it is [skills/web-reframe](../skills/web-reframe/). In the skill ZIP it is the folder directly inside the archive.
3. Confirm the final path. Avoid a second nested web-reframe folder. Start a new session in the website project.

| Host documentation | Entry file | First prompt |
| --- | --- | --- |
| [Codex](https://learn.chatgpt.com/docs/build-skills) | `.agents/skills/web-reframe/SKILL.md` | `$web-reframe Suggest a phone alternative to hover. No files.` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/web-reframe/SKILL.md` | `/web-reframe Suggest a phone alternative to hover. No files.` |
| [Antigravity](https://antigravity.google/docs/skills/) | `.agents/skills/web-reframe/SKILL.md` | `Use Web Reframe to suggest a phone alternative to hover. No files.` |

A good first answer describes a concrete touch interaction without changing files. To verify discovery, check the host's skills list or command picker too. A plausible answer alone cannot establish discovery. Other [Agent Skills](https://agentskills.io/specification) clients have their own discovery settings.

## Optional installer

Use the full repository with Node 20 or newer. Run from its root. Choose codex, claude or antigravity. Quote paths with spaces. The project folder must already exist.

```sh
node scripts/install.mjs codex "D:/Sites/My Site" --dry-run
node scripts/install.mjs codex "D:/Sites/My Site"
node scripts/install.mjs codex "D:/Sites/My Site" --check
```

On macOS or Linux use a path such as `"/home/alex/sites/my-site"`. The first command previews the destination, the second writes a new project copy, and the third checks file contents against this release. A successful check verifies files only. This tool never fetches packages, starts a model, grants permissions or changes global settings. It refuses links in the destination skill path, extra files and different versions. For an interrupted copy inspect the partial directory before retrying.

## Personal installation

Use a personal copy across projects. Pick one host and one scope. Substitute `codex` or `claude` as needed. The default project command still requires an existing project path.

```sh
node scripts/install.mjs antigravity --global --dry-run
node scripts/install.mjs antigravity --global
node scripts/install.mjs antigravity --global --check
```

| Host | Personal destination under the default home |
| --- | --- |
| [Codex](https://developers.openai.com/codex/skills/) | `~/.agents/skills/web-reframe/` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `~/.claude/skills/web-reframe/` |
| [Antigravity](https://antigravity.google/docs/skills/) | `~/.gemini/config/skills/web-reframe/` |

The installer uses the operating system home. For custom profiles, copy manually into the configured skills directory. Antigravity may also discover the shared Codex personal folder. Check for duplicates. A personal installation writes skill files without editing host settings. Reopen the host and confirm the path in a fresh session. Try “Use Web Reframe to compare these interactions” when supported. File verification alone cannot confirm activation.

## If something is missing

- **No command** — confirm the workspace, path, capitalization and host settings. Remote sessions need the skill in their own workspace. Avoid duplicate copies of the same name. When direct file reading is supported, ask the agent to follow the installed SKILL.md explicitly.
- **No browser** — provide a description, screenshots or a short clip. A still cannot show timing. An agent with native browser access may have everything it needs. [Observation options](../skills/web-reframe/references/observe.md) explain optional Playwright support.
- **No Node** — copy manually. Ask for a text explanation or an agent-built preview using the available tools. The optional composers require Node. The Python release script is for maintainers.
- **Private notes** — keep working files and generated evidence outside the published website. Add private paths to your project's ignore rules where appropriate. This installer never edits your project settings.

## Upgrade or remove

Back up your customizations outside the skills directory. Review the [changes](../CHANGELOG.md), move the old skill folder aside, install the new version and reapply only intentional changes. Keep existing private records and matching Lab drafts. In particular, an overlay update from 1.0 leaves old demo HTML behind. Use a fresh folder for 1.1 and later. To uninstall, remove only the installed skill folder after checking it contains no work you want to keep. Codex and Antigravity may share that folder. Restart the session.
