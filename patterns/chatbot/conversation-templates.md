# Conversation templates

Give an empty chat a short list of proven starting messages, and let people save their own, so nobody begins from a blank box.

## Recipe

1. In an empty chat, show the templates in a `RowList` above the `ChatInput`. The `name` says what the template
   is for; the `detail` shows its full text.
2. Mark what the person must fill in with square brackets: "Who most likely owns [resource]?".
3. Pressing a row puts the text in the `ChatInput`. It does not send.
4. While brackets remain, the `hint` says to replace them. The person edits, then presses Send.
5. Offer a small quiet "Save as a template" Button in the `ChatInput`'s `actions`, enabled when the draft is not
   already a template.

## Rules

- A template fills the box and stops. Sending is always a separate press, after the person has read the text.
- Show the whole template before it is picked. A name alone hides what will be asked.
- Blanks are obvious and few. A template with five blanks is a form; build a form instead.
- Once the chat has started, the templates step aside. They are for starting, not for every turn.
- Saved templates belong to the person who saved them, unless they choose to share them.

## Example

See `patterns/examples/chatbot/ConversationTemplates.tsx`.
