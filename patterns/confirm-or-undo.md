# Confirm or undo

Confirm what can't be taken back. Offer Undo for what can. Never both, and never neither.

## Decision table

| The action | Use | Why |
|---|---|---|
| Can be reversed by the app (archive, assign, snooze, dismiss) | Do it at once, then `Toast` with Undo | Asking first slows down the common case |
| Can't be reversed (delete, revoke a key, purge data) | `ConfirmSheet` before it runs | There is no way back, so the pause is worth it |
| Reaches other people (send, notify, publish) | `ConfirmSheet` with `kind="primary"` | A sent message can't be unsent |
| Changes nothing yet (open, filter, select) | Neither | Nothing to protect |

## Recipe

- **Undo:** run the action, then show a `Toast` that says what happened. It stays 10 seconds. If the toast
  is the only way back, set `persist` so it stays until dismissed.
- **Confirm:** the title is a question about the action ("Delete vol-0a31f2?"). The body says what is
  lost and that it can't be undone. The button repeats the action ("Delete vol-0a31f2"). Cancel is always
  there and has focus first.

## Rules

- A `destructive` Button always has one of the two. The lint rule `legend/destructive-needs-safety`
  checks this.
- Do not confirm reversible actions. People learn to press through dialogs they see too often.
- A toast never covers a sheet. Show it after the sheet has closed.

## Example

See `patterns/examples/ConfirmOrUndo.tsx`.
