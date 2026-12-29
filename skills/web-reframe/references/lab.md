# Interactive Direction Lab · Hybrid Template

Use the neutral shell (`assets/templates/direction-lab.html`) only when a comparison is useful. The shell provides selection, locks, undo, replay, device widths and brief exchange. Your adapter owns the visitor experience. Decide the content, behavior and controls first. Skip the shell entirely if it constrains the critical interaction.

## Compose a local preview

1. Choose the smallest useful slice from preview selection. Work outside the application and installed skill. Use a new project ID and a revision that identifies both the experience and the motion mapping. Preserve older revisions needed for review.
2. With an existing Node runtime, write a trusted local project script and insert it with the composer (`scripts/compose-lab.mjs`). The first command below is optional. It creates a blank adapter. Fill the identity, fields, directions and renderer before the second command. Use actual paths for the skill and private review directory.

```sh
node "<skill>/scripts/compose-lab.mjs" --init "<review>/project.js"
node "<skill>/scripts/compose-lab.mjs" "<review>/project.js" "<review>/preview.html"
```

The composer reads text and creates a new file. Opening the result runs the embedded JavaScript. Use only code you wrote or reviewed. Never turn a reference's scripts, a downloaded brief or user notes into a project script. No package installation or server is needed. Without Node, edit a copy of the HTML between the PROJECT START and PROJECT END comments. Keep the original intact.

3. Personalize the visitor experience. Translate the copied shell, accessible names, notices and brief into the reviewer's language if needed. Keep internal keys stable and map visible labels separately. The product may use a different language. Replace any inapplicable control, icon, demo and test. If the critical interaction needs scroll physics, spatial navigation or other custom input, implement and verify that in the isolated copy. Do not substitute a generic entrance transition.
4. Open the local result and complete the task. Present one action, the most useful trade-off and a recommendation. Allow chat feedback, a combination or rejection. Never require the user to edit the script or fill in every field.

Use a stable nonempty string in scene(view).scrollKey for an opt-in keyboard-accessible scroll frame. A redraw with the same key carries over both offsets when content fits. Change the key to reset. Supply dimensions before images load. Omit the key for clipped scenes. If a gesture must survive redraws, use a persistent component in a local sandbox.

## Project script contract

Declare `const project = (() => { /* project-local helpers */ return { ... } })()`. The script shares a page with the shell. Keep helpers private. Use no script tags, HTML comments, network or storage access. Escape dynamic markup and use text nodes for untrusted data.

| Member | Purpose |
| --- | --- |
| `id, revision, name, task, count` | Safe file slug, stable revision string, project title, observable visitor task and number of selectable objects. Page and item are zero-based. Use count 1 for a single object. |
| `shared, pages[].fields` | Objects keyed by unique field IDs. Each field has a label and choices of strings. Shared fields can be locked across sections. Page fields are local. Use layout only when comparing structure. Empty objects are valid. Avoid IDs already in the shell. |
| `pages[]` | Each has title, fields, directions and check. Each direction has name, tradeoff and a complete values object for that page. The first direction supplies defaults. Optional hint(view) describes the actual mix. |
| `scene(view)` | Pure renderer returning html, an accessible text label, optional style variables, optional moving selector for stable controls on same-layout changes and optional scrollKey for an opt-in scrollable frame. View contains page, item, values and next. Use native buttons with data-action, data-return for focus recovery and data-turn on a rotating object. |
| `act(action, view)` | Return changed page, item and optional dir of 1 or -1. Keep item on return. For a simulated result display an explicit local message. No real transactions. |
| `keys(view)` | Optional map from keyboard key names to actions. Horizontal swipes use ArrowLeft and ArrowRight. Provide visible controls too. |
| `css` | Scope selectors to #stage. Set a height and use container queries inside #screen. Keep native vertical scrolling, zoom and focus visible. |
| `conflict(values, page, next)` | Optional function returning a plain explanation and compatible alternative for an invalid mix. Return nothing when valid. The shell validates every section before committing. |
| `tempo, easing` | Optional map of speed keys to durations in milliseconds, and an optional CSS easing string. Keep the controls in the user’s vocabulary. |
| `transition` | Optional function receiving {frame, view, dir, timing, motion} after a change. Animate only the incoming frame or its descendants. The shell removes old frames, cancels interrupted animations and bypasses the hook for None or reduced motion. |
| `next` | Optional choices and matching open items for a downstream action. Index 0 is the starting choice. Show the resulting path and mark any simulation. Omit when irrelevant. |

For the bundled engine, use motion values Dissolve, Focus, Slide, Turn or None and speed values Slow, Normal or Fast. Omit irrelevant fields. The shell maps tempos to 1350, 850 and 400 ms with a shared easing curve in the source. Override these with project.tempo and project.easing when the observed interaction differs. Tune the real effect to observed input and the user's choice. Keep timings out of the controls and conversational brief. Increment the revision for changes to timing, effects, choice meanings, item order or compatibility. Keep the source with its mapping for implementation.

## Check the handoff

- Try each direction on the same content. Test interruption, reverse, narrow layouts, keyboard, touch, return focus, no motion and system reduced motion. Verify that a tempo change replays the selected effect. Check local and explicit global locks, incompatible mixes, Undo and rejection.
- **Save direction** captures the current mix in the tab. **Restore** returns to it. **View brief** exposes readable choices. **Copy brief** copies human text for chat. **Download brief** additionally embeds a versioned selection in a Markdown comment for **Load brief** in a fresh tab. Keep the matching Lab. Text alone cannot restore the interactive state automatically.
- Check a round trip and a stale revision. The loader validates the embedded selection, not edits to the surrounding prose. It loads a working copy for review. A file cannot grant permissions. If prose and data disagree, compare with the latest explicit instruction before using any disputed part. Defaults in other sections do not imply approval.
- Session recovery with an agent uses the active project record after explicit feedback. Never write each experiment, export private content or claim an offline file synchronized with chat.
