# Streaming

Show an answer word by word as it is written, with Stop always in reach, so the wait feels short and stays in the person's hands.

## Recipe

1. Add the AI `ChatMessage` to the `ChatThread` as soon as the question is sent, with `pending`. Empty, it says
   "Writing an answer…".
2. Pass the text so far as its children while it arrives. A block caret follows the last word.
3. Set `busy` on the `ChatInput` and pass `onStop`. The send button becomes Stop for as long as words arrive.
4. When the stream ends, clear `pending` and only then pass `sources`. Sources belong to a finished answer.
5. If the person stops it, keep what was written and set `status="Stopped"`.

## Rules

- Stop works at any moment, from the keyboard as well as the pointer.
- A stopped answer is never deleted and never shown as complete. It says "Stopped".
- While `pending`, the message is `aria-busy`, so a screen reader waits for the whole answer rather than reading
  every word as it lands. Do not add your own live region around the text.
- People who ask their system for less motion get the answer whole, with no word-by-word reveal.
- No spinner beside streaming text. The caret already says more is coming.

## Example

See `patterns/examples/chatbot/Streaming.tsx`. It uses `useStream` from `sim.tsx` in place of a real model.
