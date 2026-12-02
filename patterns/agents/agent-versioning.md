# Agent versioning

Let people try a new version of an agent on a share of its runs, compare it with the current one on the same measures, and switch or go back in one press.

## Recipe

1. Say what differs between the versions in a `LeadList`, in plain words, including what has not changed: its limits.
2. Set the share of runs that go to the new version with a `Slider`, capped while it is a trial.
3. Compare the versions in a `Table`: role, runs, the share that finished without a failure, and cost a run.
4. Say what the numbers mean in a line with `role="status"`. With too few runs, say so and how many are needed.
5. The primary Button, "Make v2.2 the default", is disabled until there are enough runs. Beside it, "Stop the trial".
6. Switching shows a `Toast` with Undo, and the old version stays available: "Go back to v2.1".

## Rules

- A new version starts on a small share of runs and never on all of them.
- The versions are compared on the same measures over the same period. Otherwise it is not a comparison.
- Do not call a winner on too few runs. The screen says when the difference can't be trusted yet.
- A new version inherits the limits of the old one. Widening them is a separate, deliberate change.
- Going back is always one press and always possible. The previous version is kept, not replaced.

## Example

See `patterns/examples/agents/Versioning.tsx`.
