# Response refinement

Let people reshape an answer with one press (shorter, more detail, more formal, try again) instead of typing a new prompt.

## Recipe

1. Pass two to four small Buttons as the AI `ChatMessage`'s `actions`. Name each by what the answer becomes:
   "Shorter", "More detail", "More formal". Add "Try again" last.
2. On press, rewrite the same message in place. Stream the new text with `pending`, as in the Streaming pattern.
3. Set `status` to the version now shown ("Shorter", "Second attempt"), so it is clear this is not the first answer.
4. Disable the actions while the rewrite arrives, and show `sources` again when it is whole.

## Rules

- A refinement changes how the answer is told, never what is true. Its sources stay the same; if they would
  change, it is a new question.
- Every action is secondary and small. None of them is the view's primary button.
- The actions only rewrite the message. They never change the thing being discussed.
- Keep the earlier versions if people may want them back; the regeneration pattern shows how to step between them.

## Example

See `patterns/examples/chatbot/ResponseRefinement.tsx`.
