# Message pinning

Let people pin the messages they will need again, list the pins at the top of the chat, and jump from a pin back to its place.

## Recipe

1. Give every `ChatMessage` a small quiet "Pin" Button in its `actions`. Pinned, the button reads "Unpin" and the
   message shows `status="Pinned"`.
2. Above the thread, list the pins in a `RowList`, in the order they appear in the chat. The `name` is the
   message's text and the `detail` is its writer and time.
3. Each row's `trailing` is a small "Jump to" Button.
4. Give each message an `id`. Jump to scrolls that message into view and moves focus to it.
5. With no pins, say what pinning is for in one line, instead of showing an empty box.

## Rules

- Pinning is the person's act. The assistant may answer "what did we decide?", but it does not pin for them.
- A pin is a pointer, not a copy. It shows the message as it is, and unpinning never deletes the message.
- Jump to moves keyboard focus as well as the scroll position, so the next Tab starts from that message.
- Unpin acts at once and needs no confirmation: pinning again undoes it.
- A pinned AI answer keeps its AiLabel and sources where it sits in the thread.

## Example

See `patterns/examples/chatbot/MessagePinning.tsx`.
