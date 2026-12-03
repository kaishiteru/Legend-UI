# Magic edit

Let people select some of their own words and ask the assistant to rewrite just those, see the rewrite beside the original, and choose whether to take it.

## Recipe

1. Keep the text in a `TextArea`. Track what is selected with its `onSelect`.
2. Say how much is selected in a line with `role="status"`: "18 words selected." or "Nothing is selected."
3. Under the text, offer the rewrites as small Buttons named for the result: "Make professional", "Shorter",
   "Fix grammar". They are disabled while nothing is selected.
4. Show the rewrite as a proposal in a `Section` with `ai`: a `LeadList` with "Yours" and "Suggested".
5. Say that only the selected words change.
6. Offer "Replace my words" and "Keep mine". Replacing shows a `Toast` with Undo.

## Rules

- The assistant proposes; the person replaces. Nothing in their text changes until they press the button.
- The rewrite covers the selection and nothing else. Words outside it are never touched.
- The actions are always on screen, not in a bubble that appears over the selection. A bubble can't be reached from the keyboard and covers the text.
- Selecting works with the pointer and with Shift and the arrow keys, and the count says what was caught.
- A rewrite changes wording, not facts. If it would drop a name, a number or a date, it says so.

## Example

See `patterns/examples/inputs/MagicEdit.tsx`. The rewrites are made by simple rules, standing in for a model.
