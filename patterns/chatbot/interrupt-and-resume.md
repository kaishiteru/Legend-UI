# Interrupt and resume

Let people pause an answer part-way, keep what was written, and carry on from the same word with the same context.

## Recipe

1. While the answer streams, the `ChatInput` is `busy` and its button is Stop, as in the Streaming pattern.
2. On Stop, clear `pending`, keep the text so far, and set `status="Paused"` on the message.
3. Give the paused message two small `actions`: "Continue" and a quiet "Start over".
4. Continue streams on from the word where it stopped. Start over writes the answer again from the top.
5. Say what Continue does in the `ChatInput`'s `hint` while paused. When the answer finishes, remove the status
   and the actions, and show `sources`.

## Rules

- Pausing never loses text. What was written stays on screen, marked "Paused", not greyed out or hidden.
- Continue uses the same question and context. If the person types something new instead, that is a new turn.
- A paused answer shows no sources yet: it is not finished, and should not look checked.
- "Paused" is a status word, not a colour. Nothing here is critical or needs a Badge.

## Example

See `patterns/examples/chatbot/InterruptResume.tsx`.
