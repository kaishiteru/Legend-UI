# Export conversation

Let people take a chat out of the app as a file, in a format that suits where it is going, without losing who wrote what.

## Recipe

1. Name what will be exported: the chat's title, how many messages, and its date.
2. Offer the formats in a `RadioGroup`, each labelled with what it is for: "Markdown, to paste into a ticket or a
   doc", "JSON, for scripts and other tools", "PDF, to send or print".
3. Add options as `Checkbox`es. "Include each answer's sources" is on by default.
4. One primary Button, "Export this chat", starts the download.
5. Afterwards, say it worked in a line with `role="status"`, and show the file as a `FileCard` with its name and size.

## Rules

- Every format names the writer of each message and marks AI messages as AI. The label must survive outside the app.
- Sources go with the answers they support. Leaving them out is the person's choice, never the default.
- Export what is on screen: the branch and the answer versions the person is looking at, not hidden ones.
- An export is a download to the person's own device. Sending a chat to someone else is a different action,
  with its own confirmation.
- If a format can't be made, say so and name one that can. Never hand over an empty file.

## Example

See `patterns/examples/chatbot/ExportConversation.tsx`. The simulation writes real Markdown and JSON files; it has
no PDF writer and says so.
