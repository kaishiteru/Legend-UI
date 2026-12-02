# Escalation thresholds

Let a person draw a line by risk, such as cost. Below it the agent acts by itself; above it the agent stops and asks, one item at a time.

## Recipe

1. Set the line with a `Slider` whose label is the rule: "Ask me before archiving anything that costs more
   than $100 a month".
2. Under it, say what the line means for this job: "The agent archives 2 of 4 by itself and asks about 2."
3. Show the job as a `RunLog`. Each step's `input` gives the number that was measured against the line:
   "$412 a month, over your $100 line".
4. A step under the line runs and reads "Done". A step over it stops as "Needs approval", with "Approve this
   one" and "Skip".
5. After an approval the agent goes on, and stops again at the next step over the line.

## Rules

- The line is drawn by a person, in a unit they understand: money, number of people reached, amount of data.
- Crossing the line narrows the agent's freedom for that item only. It does not stop the whole job.
- One approval covers one item. It does not move the line.
- Each stop says why: the measured value and the line it crossed.
- Some things are over every line. What can't be undone asks regardless of cost.

## Example

See `patterns/examples/agents/EscalationThresholds.tsx`.
