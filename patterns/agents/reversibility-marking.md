# Reversibility marking

Label each action an agent plans by how easily it can be undone, so people know where to slow down before they say yes.

## Recipe

1. List the planned actions, each with a `Checkbox` so it can be left out.
2. Under each action, say how it is undone in plain words: "Easy to undo: remove the tag", "Hard to undo:
   restoring takes about an hour and a Platform engineer".
3. Mark an action that can't be undone with a caution `Badge`, "Can't be undone", and leave it unticked to start with.
4. Sum up the choice in a line with `role="status"`: how many are chosen, and whether any can't be undone.
5. On Continue, run what can be undone at once and offer Undo in a `Toast`. If the choice includes something
   that can't be undone, open a `ConfirmSheet` that names it first.

## Rules

- Three levels are enough: easy to undo, hard to undo, can't be undone. Say what "hard" costs.
- Only "can't be undone" gets a Badge. Marking everything teaches people to ignore the mark.
- The irreversible action is opt-in. Nobody agrees to it by pressing Continue on a list they skimmed.
- Undo is offered only for what can really be undone. After an irreversible action, the Toast says so.
- The label describes the action, not the agent's confidence. A sure agent can still do something permanent.

## Example

See `patterns/examples/agents/ReversibilityMarking.tsx`.
