# Pre-task cost estimate

Before a run starts, say what it is expected to cost in money and time, how that compares with the person's cap, and what makes it bigger or smaller.

## Recipe

1. Name the job, then let the person size it with `Segments`: 1 account, 3 accounts, all 12.
2. Show the estimate in a `LeadList`: cost as an amount and a range, time in minutes, and what drives both
   (resources, tokens).
3. Compare it with the cap on a `Meter`: "$0.42 of $2.00".
4. Put the amount on the primary Button: "Run for about $0.42".
5. Over the cap, replace the green light with a `Note` that says by how much and what to do, and disable the Button.
6. Afterwards, say what it really cost next to what was estimated.

## Rules

- An estimate is a range. One exact figure promises more than anyone knows.
- The cap is the person's or their admin's. The agent never starts a run it expects to go over, and never raises the cap.
- Changing the size of the job changes the estimate at once, so people can trade cost against coverage.
- Report the real cost when the run ends. Estimates only earn trust when they are checked.
- Inside the cap is not a goal reached. Say it in words; keep green for something that was achieved.

## Example

See `patterns/examples/agents/CostEstimate.tsx`.
