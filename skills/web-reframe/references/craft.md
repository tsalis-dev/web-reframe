# Frontend and motion craft

Start with the actual input, subject, resting state and interruption. Follow the project's conventions. Prefer native behavior and existing tools. A visually similar end frame can hide a different interaction.

## One tick keeps moving

Determine whether the document, an inner panel or a transformed layer moves. Compare distance, direction, time to halfway and stop under the same input. Preserve native scrolling when it already fits. CSS smooth scrolling for anchors alone cannot reproduce wheel momentum.

For a decorative follower, listen passively to native scroll, update a target and run one animation loop while unsettled. For elapsed seconds dt and chosen response time tau, use:

```js
const step = 1 - Math.exp(-Math.min(dt, 0.05) / tau)
current += (target - current) * step
```

Use a positive tau. A simple exponential reaches halfway at tau × ln(2). Use that estimate only when the measured curve fits. Snap tiny residuals, stop idle frames and reset the clock on resume. Retarget from the visible position on reversal. Measure again at multiple refresh rates. Avoid layering smoothing on inertial trackpad input.

If the page itself must coast, first try an existing scroll controller. Scope custom input narrowly. Let zoom modifiers, nested scrollers, keyboard navigation, selection, touch and edge handoff through. Handle wheel delta units. Keep focus, anchors and history synchronized. Retain the native path for reduced motion. Test a mouse and trackpad separately when available.

## Pinned story and horizontal travel

Use a tall section with a sticky inner viewport. Check ancestor overflow and available height. Measure travel as max(0, track.scrollWidth − viewport.clientWidth). Map clamped section progress to the negative travel on X using a supported scroll timeline or one scheduled transform. Recompute on resize and image decode. Release at both edges. On narrow screens or reduced motion, keep all content reachable in reading order. Test keyboard focus reaching the last item and browser chrome resizing on mobile.

## Hover preview without flicker

Keep one stable preview frame with two layers. Reserve dimensions, decode the requested asset before swapping, and ignore late completions using a selection counter. Keep the current layer until the next is ready. Use pointer events for position, focus for keyboard and an explicit touch alternative. Animate transforms and opacity. Sample the latest pointer once per frame. Cancel stale exits on re-entry. Test A → B → A while images arrive out of order.

## Detail and return

Store the selected ID, scroll owner, offset and focus origin. Use a supported View Transition or measure first and last rectangles and animate the inverse transform using WAAPI. Interrupt from the current visible state. On return restore the list and materialize a virtual item before measuring it. Restore focus with preventScroll. Fall back to immediate navigation when the item disappeared or motion is reduced. Check back, escape, rotation and slow image loads.

## Visual translation

Extract relationships such as title-to-caption scale, crop, whitespace and cadence. Set a few project-specific CSS variables from actual content. Verify long labels, fallback fonts and real aspect ratios at narrow widths. Compare the defining gesture with the agreed revision. Record the smallest useful correction.
