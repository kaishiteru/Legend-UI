# Suggest, ask first, act

Give an agent three modes, from proposing steps to running them, and make the current mode and what it allows plain at all times.

## Recipe

1. Offer the modes as `Segments` labelled "The agent may": Suggest, Ask first, Act.
2. Under the Segments, say in one sentence what the chosen mode lets the agent do.
3. Show the task as a `RunLog`. In Suggest, each step waits as "Suggested" with a "Run this step" Button.
4. In Ask first, steps that only read run by themselves; a step that changes something stops as "Needs
   approval" with "Approve" and "Skip".
5. In Act, the agent runs every step it can undo. It still stops before a step that can't be taken back.

## Rules

- No mode lets an agent do something irreversible unasked. Act widens what runs; it does not remove the last check.
- The mode is the person's setting. The agent never moves itself to a wider mode.
- Start new users, and new kinds of task, on the narrowest mode that is useful.
- Changing mode applies from the next step. It never re-runs or undoes what is already done.
- Skip is offered wherever Approve is, so the person is never choosing between "yes" and stopping everything.

## Example

See `patterns/examples/agents/AutonomyModes.tsx`.
