# Contributing

Start with one observable problem. Include a small fictional example, the outcome you expected, what happened and the limits of the evidence. You can also run a [short field exercise](tests/field.md). Keep personal and customer information out of submissions.

## Working on the skill

- Edit [the source folder](skills/web-reframe/). Keep the entry point brief and put task-specific detail in the matching reference. Link a new reference from a relevant entry.
- Keep the core usable without a terminal or network. Optional helpers should preserve existing user files, expose assumptions and avoid unexpected dependencies.
- For browser tools edit the modules or shared files first. Build test pages in a temporary directory using the [test fixtures](tests/fixtures/). Keep generated HTML, recordings and test data outside the installed skill. Keep reports backward compatible.
- Run the [checks](tests/README.md) relevant to the change. For routing changes try a fresh session with a concrete task and record behavior. Never submit chat histories or unredacted logs.
- Keep release inputs explicit. Update the SHA-256 digest of each reviewed skill file in [skill.json](scripts/skill.json) using LF line endings. Include new repository files in [repository.txt](scripts/repository.txt). The packaging script checks hashes and links before creating archives.

Explain how the change affects a user and what you tested. Contribute only material you can share under the [MIT License](LICENSE).
