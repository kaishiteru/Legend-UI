# Autonomy budgets

Before an agent runs unattended, let a person cap how many actions and how much time it may use. When it reaches a cap, it stops and asks.

## Recipe

1. Before the run, say what it will do and how big the job is: "42 resources".
2. Set the caps with two `Slider`s: "Stop after 20 actions" and "Or after 15 minutes". Start with modest values.
3. While it runs, show a `Meter` for each cap with the number written out: "8 of 20", "11 min left of 15".
4. Offer "Pause" and a quiet "End the run" for as long as it runs.
5. At a cap the agent stops. Say so in a `Note`: what was done, what is left, and one Button that allows a
   stated amount more, beside "End the run".

## Rules

- The agent never raises its own budget. Only a person's press allows more.
- Whichever cap comes first stops the run. Say which one it was.
- Stopping at a cap is not a failure. Use a caution Note, not a critical one, and keep everything already done.
- The extension is a stated amount ("10 more actions and 5 minutes"), never "keep going".
- Pause and End work at any moment, and ending says exactly how far the run got.

## Example

See `patterns/examples/agents/AutonomyBudget.tsx`.
