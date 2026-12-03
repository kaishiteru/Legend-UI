# Context mentions

Let people point the assistant at a file, a resource or a person by typing @ and its name, and show that a mention means the assistant will read it.

## Recipe

1. When the word being typed starts with @, pass the matching things to the `ChatInput` as `suggestions`,
   labelled "Mention". The `detail` says what kind of thing each is.
2. On pick, replace the half-typed word with the whole name and a space.
3. Show every real thing mentioned in the text as a `Tag` in `attachments`. The chips follow the text: delete a
   mention and its chip goes.
4. Say in the `hint` how many things the assistant will read.
5. Name what was read as the answer's `sources`, and have the answer say what it read.
6. Say the way in on the placeholder: "type @ to mention a file, a resource or a person".

## Rules

- A mention is a reference, not decoration. If it appears as a chip, the assistant reads it; if it can't be read, it is not offered.
- Only things the person may see can be mentioned. The list is their workspace.
- Text after @ that matches nothing stays plain text. It gets no chip and is not treated as a mention.
- Mentioning a person does not notify them. If it ever does, say so before sending.
- Mentions and context chips are one list of what goes with the message, shown in one place.

## Example

See `patterns/examples/inputs/ContextMentions.tsx`. Context chip management is the same idea from a menu.
