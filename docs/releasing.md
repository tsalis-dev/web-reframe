# Release procedure

1. Review the [compatibility record](compatibility.md), [test instructions](../tests/README.md), license and [changes](../CHANGELOG.md). Use a clean checkout. Check that only public files are tracked. Keep credentials, user examples and local evidence outside the repository.
2. Confirm the version in SKILL.md, the changelog and scripts/skill.json. Compare tracked paths with scripts/repository.txt and the skill inventory. Run the seven local test scripts listed in the test instructions.
3. Run `python scripts/package.py dist` with Python 3.10+ and a fresh output directory. Verify both ZIPs and SHA256SUMS.txt. The skill archive must open directly to web-reframe/SKILL.md. The repository archive must contain the same skill under web-reframe/skills/web-reframe.
4. After approval, publish the reviewed repository to the intended GitHub owner. Suggested repository name is **web-reframe**. Suggested description is “Turn website references into original, testable sites with a portable Agent Skill.” Suggested topics include agent-skills, web-design, codex, claude-code, antigravity and playwright.
5. Review CI results, create the matching version tag on the verified commit and attach the two archives and SHA256SUMS.txt to a release. Use the corresponding changelog section and link the installation guide. Test the downloaded files from a fresh project.

The verification workflow has read access and no publishing step. GitHub-generated source archives may have a different root folder. When upgrading from 1.0, keep any generated work elsewhere and replace the whole skill directory. Overlaying folders can leave obsolete example files behind. The optional installer lives in the repository package. The standalone skill ZIP supports manual installation.
