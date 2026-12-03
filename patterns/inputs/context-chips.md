# Context chip management

Show everything the assistant will read as removable chips on the message box, and let people add more from a menu, so nothing is included without their knowing.

## Recipe

1. Put a `Menu` labelled "Add context" in the `ChatInput`'s `actions`. Each item is something the assistant could
   read, with a `detail` line saying what it holds.
2. Show each chosen source in `attachments` as a `Tag` with `onRemove`.
3. Take a source out of the menu once it is added, and put it back when its chip is removed.
4. Say the count in the `hint`: "The assistant will read 2 sources, and nothing else."
5. A source that can't be used stays in the menu, disabled, with the reason as its `detail`.
6. Name the sources that were sent as the answer's `sources`. If the answer needed one that was missing, it says which.

## Rules

- The chips are the whole context. If the assistant can read it, it is a chip.
- Start with the least that makes sense, usually the thing on screen. The person widens it.
- Removing a chip takes effect for the next message. It can't unread what an earlier answer already used, and the thread shows what each answer had.
- With no chips, say so: "The assistant will read nothing but your message."
- Say when a source is large enough to matter for cost or time, before it is added.

## Example

See `patterns/examples/inputs/ContextChips.tsx`.
