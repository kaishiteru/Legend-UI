# Motion

Legend UI holds still. A technical tool is read, not watched, so movement is kept for the few places where it tells the person something.

## What moves

Three things, and nothing else.

| Job | What it looks like | Timing |
|---|---|---|
| A change of state | A button's border and glow under the pointer, a toggle sliding across, a tree arrow turning | `--lgd-duration-fast` |
| Something is working | A spinner turning, a caret blinking at the end of a streaming answer | `--lgd-duration-loop`, repeating |
| A backdrop behind a title | `DitherBackdrop` only | Its own, set by the component |

## What does not move

- **Things that open.** Sheets, menus, toasts, tooltips and accordion panels appear at once and leave at once. No slide, fade or scale.
- **Layout.** Never animate width, height, margin or position. Only transform, opacity, colour and shadow change over time.
- **Attention.** Nothing bounces, pulses or flashes to be noticed. That is the job of colour and of a Badge, under rules 2 and 3.
- **Content.** Text and rows are there as soon as they exist. No staggered lists, no shimmer, no delay before something can be read or pressed.
- **Working content.** A backdrop never sits behind a list, a form or a chart.

## Timing

- Use a duration token. `fast` is for a change of state; `loop` is one turn of a spinner or one blink of a caret.
- Easing is the browser's default for a change of state, `linear` for a spinner and `steps()` for a caret. Legend has no curves of its own.
- No delays. A change starts when the person acts.
- `--lgd-duration-toast` is how long a toast waits, not how long anything moves.

## When someone asks for less motion

`@legend-ui/core` stops every transition and animation when the system asks for reduced motion. Build so that nothing is lost when it does.

- Never wait for an animation to end before showing or doing something.
- A spinner that has stopped looks like an icon, so always put words beside it that say what is working.
- A streaming answer or a scripted run shows whole, in its settled state.
- Motion driven by a script, such as a canvas or a timer, must read `prefers-reduced-motion` itself. CSS can't stop it.

## Checks

- `legend/motion-tokens` rejects a raw time in a `transition` or `animation`. Zero is allowed.
- The browser checks run every example in its settled state, so a screen that only works mid-animation fails them.
- The rest is checked by review.
