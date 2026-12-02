# Conversation tags and labels

Let people label a chat in their own words and filter by label later. The assistant may suggest labels, but a person adds them.

## Recipe

1. Under the chat's title, add a `TagInput` labelled "Labels". Enter or a comma adds one; each has a remove button.
2. Keep labels in one form with `validate`: lower case with hyphens, like `cost-review`. The error says how to fix it.
3. If the assistant suggests labels, show them apart from the person's, in a `data-ai` block with the `AiLabel`,
   as small "Add" Buttons. Pressing one adds it like any typed label.
4. In the chat list, show each chat's labels in its row's `detail`.
5. Filter the list with a `Select` of every label in use, starting on "Any label", and say how many chats match.

## Rules

- A suggested label is not a label until a person presses Add. Nothing is tagged automatically.
- Labels are neutral. They never carry a colour or a tone; something that needs doing is a Badge, not a label.
- Once added, a suggested label looks like every other label. Who suggested it stops mattering.
- Cap the count (six here) and say so when it is reached. Ten labels on a chat describe nothing.
- Removing a label is reversible by typing it again, so it needs no confirmation.

## Example

See `patterns/examples/chatbot/ConversationTags.tsx`.
