# How does the page respond?

Observe first. A beginner may say “I like this site” without knowing that the pause **after** an input is the part they like. Use the [permission and observation rules](observe.md). Keep the tests proportional to the task.

## Find the behavior without prompting the user

1. **Establish a baseline.** Check that the intended content is visible and interactive after fonts, imagery and any entrance sequence. Let the page sit untouched. Note independent motion, scroll position, viewport and available inputs. Avoid controls, embedded frames and scroll boundaries for the main trial.
2. **One step, hands off.** Send one small wheel input over the content. Observe from before the event through the first response, middle and complete stop. Does the page jump, follow the wheel, coast to a stop, snap to a panel, or keep moving on its own? Compare the document with a visible feature. A panel can stay pinned while its contents slide sideways. A stationary document can contain a moving scroller.
3. **Interrupt.** Reverse once after settling. Repeat and reverse while the page is still moving. Try a short burst if important. Does the new input take control promptly, build speed, or wait behind previous inputs? Repeat away from the edge before concluding. A programmatic jump, scrollbar drag or anchor transition cannot establish wheel feel.
4. **Follow the pointer.** If relevant, enter one item, hold still, move inside it, switch directly to its neighbor, switch back quickly and leave the list. Track the frame and its contents separately. Look for clipping, scale, opacity, lag behind the pointer, a blank frame between images, stale content or delayed dismissal. Check which image wins. Try keyboard focus and tap alternatives where supported.
5. **Test the actual signature.** For a drag, test release and cancellation. For a reveal, reverse across the threshold. Compare wide and narrow behavior. State the exact input tested. Avoid claiming touch, trackpad or physical mouse behavior from an emulated wheel.

## Turn evidence into a design choice

Keep one small record per important moment in the [brief](../assets/brief.md). Include the input, what moves and stays fixed, how it ends, what interrupts it, and confidence. Record only useful measurements. Keep raw traces private.

Example for a photo list with observed coasting and a continuous preview

> One wheel step starts the list moving right away. It travels a little farther as it slows down. Moving between titles keeps the photo frame open. I suggest keeping that rhythm while placing the frame beside the titles so it never covers them.

Carry the selected quality through the preview and build. Replay the same input under comparable conditions **before** asking for feedback. If the reference coasts but the preview stops in one frame, fix the mismatch or explain the deliberate departure. Prefer the user's approved revision when it differs from the source. Never prescribe the same easing, scroll library or timing to every project. Keep native behavior where it fits. Preserve zoom, keys, nested scrolling, touch and a reduced-motion path.

If evidence is incomplete, name the missing part. Use a short comparison preview when allowed. Only ask when the choice matters and remains unresolved, e.g. “Should the page stop with your finger or glide a little farther?” Do not ask the user to identify an easing function, library or duration.

## Optional measurement with the bundled helper

Use any capable browser tool. For an existing Playwright setup, follow [the preflight](observe.md) and run from the skill directory or adjust the script path. Supply an authorized HTTP(S) URL and a fresh private directory. Start with the first command. The second shows optional selectors for a list with a shared preview. Replace the example URL and selectors.

```sh
node scripts/observe.mjs motion "http://127.0.0.1:3000/" "./wheel-run" --width 1440 --height 900
node scripts/observe.mjs motion "http://127.0.0.1:3000/" "./list-run" --selector "main" --hover ".project" --preview ".photo" --wait 1500 --delta 120 --duration 1400
```

- The helper sends one down step, one up step, then a down/up pair about 100 ms apart at viewport center. Delta is a simulated wheel input in CSS pixels. It has no universal conversion to a hardware notch. Duration is the sample window per trial in milliseconds. Extend it if movement continues.
- Read `motion.json`. Check idle movement, available travel, actual events (one, one, two), intermediate frames and targets before interpreting the summary. Times are relative to browser event delivery. A change at 0 ms was already visible at delivery. Compare the pre-input state too.
- For document Y, `dy` is signed net travel, `positionsY` counts distinct samples and `lastChangeMs` is the last observed position change. A net zero after reversal may contain substantial movement. `quietEnd` means at least 150 ms without a sampled change. The first sampled 50% and 90% crossings are approximate. Missing crossings can indicate gaps over 80 ms, multiple inputs, no net movement, non-monotonic travel or an unsettled end. These cutoffs flag evidence quality, never design targets. Repeat sparse runs before citing timing.
- The optional wheel selector tracks the first matching element's viewport rectangle and styles. For hover, the helper centers the first row, tries the first two visible adjacent matches and measures the first matching preview plus up to four descendant images. Check `hit`, missing elements, visibility and actual content separately. The helper cannot establish visual continuity, canvas rendering or which photograph is correct on its own. Inspect the page or a short sequence directly.
- If the page is locked, the wrong element receives input, or a loader persists, report the limitation and use a targeted browser interaction. Never infer absent motion from a failed test.
