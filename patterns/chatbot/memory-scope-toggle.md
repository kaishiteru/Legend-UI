# Memory scope toggle

When the assistant could remember something, show exactly what, let the person choose how far it reaches, and save nothing until they say so.

## Recipe

1. After the answer, offer the memory in a `Card` under the thread: a `Section` with `ai`, headed "Remember this?".
2. State the memory as one plain sentence, in the words that will be stored: "Prefers a formal tone for client emails".
3. Add `Segments` labelled "Keep it for", from narrowest to widest: This chat, This project, All my chats.
   Start on the narrowest.
4. Under the Segments, say in one line what the chosen scope means and who can see it.
5. Offer "Save to memory" and a quiet "Don't save". After saving, show where it is kept, with "Change" and "Forget".

## Rules

- The assistant never saves a memory by itself. It offers; a person presses Save.
- The default is the narrowest scope. Widening it is always the person's act.
- What is stored is shown word for word, with the AiLabel, because the assistant wrote the summary.
- Forgetting is always one press away from where the memory is shown, and it is not a destructive action: the
  memory can be saved again.
- Declining costs nothing. The instruction still holds for this chat, and the offer does not come back by itself.

## Example

See `patterns/examples/chatbot/MemoryScope.tsx`.
