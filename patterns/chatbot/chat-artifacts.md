# Chat artifacts

When the assistant writes a file, code or a document, show it as a card in the message and open it in a side panel, so the conversation stays readable.

## Recipe

1. In the AI `ChatMessage`, say in one sentence what was made and that nothing has been applied.
2. Under that sentence, add a `FileCard` with the file's name, type, size and when it was drafted. Its one
   `action` is a small "Open" Button.
3. Open a `Sheet` titled with the file's name. On desktop it is a side panel beside the chat; on a phone it rises
   from the bottom.
4. At the top of the sheet, mark the content as AI-written with an `AiLabel` and one line asking for a check.
5. Show code in a `CodeBlock`, so long lines wrap on a phone.
6. Put the actions in the sheet's footer: Copy or Download first, then a quiet way back to the chat.

## Rules

- The assistant drafts; a person applies. The panel offers Copy or Download, never "Run" or "Apply" on its own.
- The card appears only when the draft is whole. A half-written file is not something to open.
- The artifact carries the AiLabel inside the panel too, because people may look at it apart from the message.
- Closing the panel returns focus to the Open button, and the conversation is where it was.
- Long content scrolls inside the panel, not the page.

## Example

See `patterns/examples/chatbot/ChatArtifacts.tsx`.
