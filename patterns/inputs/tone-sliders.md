# Tone sliders

Let people set how a piece of writing should sound with a slider or two, and watch a preview change, before anything replaces their words.

## Recipe

1. Show the person's own text first, as it is.
2. Offer one `Slider` per quality, with `format` so the value is a word, not a number: Tone from "Casual" to
   "Very formal", Length from "One line" to "Full".
3. Under the sliders, show a live preview in a `Section` with `ai`.
4. Say what does not change at any setting: the facts, the names, the numbers.
5. One primary Button, "Use this version", puts the preview in place of the text.
6. Keep a way back: "Back to my wording".

## Rules

- Each stop on a slider has a name. "3" means nothing; "Neutral" does.
- Two sliders are plenty. Five controls for style is a mixing desk, and nobody can predict the result.
- The preview is the real output, whole, not a sample sentence.
- Moving a slider never changes the person's text. Only the button does, and it can be undone.
- Tone changes wording, never facts. A formal version that drops the cost is a different message.

## Example

See `patterns/examples/inputs/ToneSliders.tsx`.
