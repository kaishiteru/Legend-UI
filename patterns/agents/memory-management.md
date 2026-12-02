# Memory management

Give people one place to see everything the assistant remembers about them, where each memory came from, and to edit or forget any of it.

## Recipe

1. Start with a `Toggle`, "Remember things between chats", and one line saying what on and off mean.
2. Show each memory in its own `Card`: the memory word for word, then where it came from and what it covers
   ("You saved this on 3 March. Kept for: this project").
3. Mark a memory the assistant worked out for itself with the `AiLabel`, say it is not used yet, and offer "Keep".
4. Give every memory "Edit" and a quiet "Forget". Edit swaps the text for a `Field` with Save and Cancel.
5. Forget acts at once and shows a `Toast` with Undo.
6. With nothing remembered, say so, and what that means for the next chat.

## Rules

- An inferred memory is a suggestion. It is not used until a person keeps it, and it says so.
- The list is complete. If the assistant can use it, it is on this screen.
- Each memory shows its source, so people can tell what they said from what was guessed.
- Forget is one press and can be undone for a moment. It is never buried in a settings page.
- Turning memory off stops it being used and stops new suggestions. It does not quietly delete what is there.

## Example

See `patterns/examples/agents/MemoryManagement.tsx`. The chatbot pattern Memory scope toggle shows how a memory is saved.
