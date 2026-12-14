# Motion

Legend UI moves a little, and only to show what just happened. A technical tool is read, not watched, so every movement is short, starts when the person acts, and never has to finish before they can go on.

## What moves

Six things, and nothing else.

| Job | What it looks like | Timing |
|---|---|---|
| A change of state | A button's border and glow under the pointer, a button sinking when pressed, a toggle sliding across, a checkbox filling | `--lgd-duration-fast` |
| A selection moving | The outline in Segments and the underline in Tabs slide from the old option to the new one | `--lgd-duration-move` with `--lgd-ease-out` |
| An accordion opening or closing | The panel grows to its content's height as the content fades in, and shrinks as it fades out | `--lgd-duration-move` to open, `--lgd-duration-fast` to close, with `--lgd-ease-out` |
| Something arriving | A sheet, menu, date picker, command bar, toast or tooltip fades in and travels a short way from where it came from | `--lgd-duration-move` with `--lgd-ease-out`; `fast` for a tooltip and a small panel under its button |
| Something is working | A spinner turning, a caret blinking at the end of a streaming answer | `--lgd-duration-loop`, repeating |
| A backdrop behind a title | `DitherBackdrop` or `PathBackdrop` | Its own, set by the component; `PathBackdrop` uses `--lgd-duration-drift` |

Where a layer comes from says what it is. A sheet rises from the bottom edge on a phone and comes in from the right as a side panel. A menu on a desktop grows out of its button. A toast comes up from the bottom edge.

## What does not move

- **Things that leave.** A sheet, menu, toast or tooltip is gone at once. The person asked for it to go, so nothing makes them wait. An accordion is the exception: it closes in place, so the rows under it would jump.
- **Layout.** Never animate the size or position of content: no height, margin or padding over time. Two exceptions: an accordion panel changes its own height as it opens and closes, and a selection mark may change its width as it slides.
- **Attention.** Nothing bounces, pulses or flashes to be noticed. That is the job of colour and of a Badge, under rules 2 and 3.
- **Content.** Text and rows are there as soon as they exist. No staggered lists, no shimmer, no delay before something can be read or pressed.
- **Working content.** A backdrop never sits behind a list, a form or a chart.
- **A native dropdown.** The list a `Select` opens is drawn by the system, so the kit can't move it. Use `Menu` where the opening matters.

## Timing

- Use a duration token. `fast` (160ms) is for a change of state; `move` (240ms) is for something arriving or sliding to a new place; `loop` is one turn of a spinner or one blink of a caret; `drift` (24s) is one slow pass of a backdrop, and nothing else.
- Easing is `--lgd-ease-out` for anything that arrives or slides: it starts fast and settles gently, so the response feels immediate. A change of state uses the browser's default, a spinner `linear` and a caret `steps()`. Legend has no springs and no overshoot.
- Travel is short: 4 to 32px, from the spacing scale. A small panel may also start at 96% of its size.
- To make a new layer arrive, use the shared `lgd-enter` animation from `@legend-ui/core` and set `--_enter` to where it comes from. Do not write a new keyframe for it.
- No delays. A change starts when the person acts.
- `--lgd-duration-toast` is how long a toast waits, not how long anything moves.

## When someone asks for less motion

`@legend-ui/core` stops every transition and animation when the system asks for reduced motion. Build so that nothing is lost when it does.

- Never wait for an animation to end before showing or doing something.
- A selection mark jumps to its new place, and a layer appears whole.
- A spinner that has stopped looks like an icon, so always put words beside it that say what is working.
- A streaming answer or a scripted run shows whole, in its settled state.
- Motion driven by a script, such as a canvas or a timer, must read `prefers-reduced-motion` itself. CSS can't stop it.

## Checks

- `legend/motion-tokens` rejects a raw time in a `transition` or `animation`. Zero is allowed.
- The browser checks run every example in its settled state, so a screen that only works mid-animation fails them.
- The rest is checked by review.
