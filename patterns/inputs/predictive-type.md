# Predictive type

Offer a guess at the rest of the sentence in faint text ahead of the caret, which Tab accepts and typing ignores, and let people turn it off.

## Recipe

1. As the person types, if what they have is the start of a question people often ask here, pass the rest to the
   `ChatInput` as `completion`.
2. The `ChatInput` shows it faint at the caret, with "Tab to accept" in the toolbar, and announces it.
3. Say in the `hint` that it is a guess and where it comes from: "from what people usually ask here".
4. Tab adds it. Typing on ignores it, and a guess that no longer fits disappears. Escape dismisses it for that text.
5. Offer a `Toggle`, "Suggest the rest of my sentence as I type", next to the box.

## Rules

- The guess is faint and never sent unless accepted. Enter sends what was typed, not what was guessed.
- Wait for a few characters. A guess after one letter is noise.
- A guess is not a fact. Unlike smart autocomplete, which completes to real names, this may be wrong, and the hint says so.
- It can be turned off in one press, where it happens, not three screens away.
- Do not guess into a box that holds a secret, a name or a number someone must get exactly right.

## Example

See `patterns/examples/inputs/PredictiveType.tsx`. Smart autocomplete is its neighbour.
