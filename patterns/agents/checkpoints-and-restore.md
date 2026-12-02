# Checkpoints and restore

Save named points during an agent's work, and let a person go back to any of them in one press, knowing what that will and won't bring back.

## Recipe

1. Show where things stand now in a `LeadList`: what the agent has changed, and what it has done that can't be
   brought back.
2. List the checkpoints in a `RowList`, oldest first. The `name` says what had just been finished ("After
   tagging Payments"), the `detail` gives the state in numbers, and the `meta` is the time.
3. Each row's `trailing` is a small "Restore here" Button. The row that matches the current state reads "You
   are here".
4. Let people save their own with a `Field` for the name and a "Save checkpoint" Button.
5. Restoring acts at once and shows a `Toast` that says what changed ("28 tags removed") with Undo.

## Rules

- A checkpoint is named for what was done, not numbered. "Checkpoint 3" tells nobody where it leads.
- Say what a restore can't reach. Messages already sent stay sent, and the screen says so before anyone restores.
- Restoring is itself undoable. The state it replaced is kept, so going back is never a one-way door.
- The agent saves a checkpoint before each stretch of changes. People can add more; they should never have to remember to.
- A restore changes things, so it follows the same limits as any other change the agent makes.

## Example

See `patterns/examples/agents/Checkpoints.tsx`.
