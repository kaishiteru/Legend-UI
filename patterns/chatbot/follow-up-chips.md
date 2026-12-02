# Follow-up chips

After an answer, offer two to four next questions as chips, so the next turn is one press away and people learn what can be asked.

## Recipe

1. When the answer is whole, show `ChatSuggestions` between the `ChatThread` and the `ChatInput`, labelled "Ask next".
2. Write each chip as the full question it sends. Pressing it is the same as typing and sending that text.
3. On press, add the question to the thread as the person's message, then stream the answer.
4. Drop a chip once it has been asked. Offer new ones that follow from the latest answer, or none.
5. Keep the `ChatInput` in place. Chips are a shortcut, not the only way forward.

## Rules

- A chip sends a message and does nothing else. Anything that changes data is a Button with its own confirmation.
- Chips wait for the end of the answer. Showing them while words still arrive moves the page under the reader.
- Never more than four, and never vague ("More", "Why?"). If you cannot write a specific question, show none.
- The question appears in the thread under the person's name, exactly as written on the chip, so the record is
  honest about what was asked.

## Example

See `patterns/examples/chatbot/FollowUpChips.tsx`.
