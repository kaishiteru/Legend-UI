# Multimodal input

Let people send pictures and files together with their question in one message, and see exactly what is going before they send.

## Recipe

1. Put a small quiet "Attach" Button in the `ChatInput`'s `actions`. It opens the file picker.
2. Show each attached file in `attachments` as a `Tag` with its name and size, and `onRemove` to take it off.
3. Say in the `hint` how many files go with the message and that the assistant reads all of each one.
4. Cap the number. At the cap, disable Attach, and if more were picked say how many were left out.
5. In the sent message, show each file as a `FileCard` under the person's text.
6. Name every attached file in the answer's `sources`, so it is clear the answer read it.

## Rules

- Nothing is uploaded or read until the message is sent. Attaching is choosing, not sending.
- Every attachment can be removed before sending, with its own named button.
- The answer says which attachment each claim comes from. A picture that was ignored should not look as if it was read.
- Say what kinds of file are taken and how big, before someone picks one that is refused.
- Dragging a file in may be added as a shortcut. The button is always there.

## Example

See `patterns/examples/inputs/MultimodalInput.tsx`. The answer is scripted; attaching uses the real file picker.
