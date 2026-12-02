# Agent performance metrics

Show how an agent is doing with a few numbers a person can act on: how often it finishes cleanly, how often it needs a person, and why it fails.

## Recipe

1. Let people choose the period with `Segments`: 7, 30 or 90 days.
2. Lead with one `Metric`, "Finished without a failure", against its target. Under target, the `tone` is
   `caution` and the `change` says by how much: "1 point under the 95% target".
3. Add a `Metric` for "Needed a person", and say that lower is not always better.
4. Add a `Metric` for the number of tasks and how long each took.
5. Show the two rates over time in a `LineChart`, told apart by line style, with the unit on the axis.
6. Show why runs failed in a `BarList`, most common first, in the words used elsewhere in the product.

## Rules

- Count a run that was stopped at a limit or handed to a person as its own thing, not as a failure and not as a success.
- A high rate of asking is the agent working as designed. Do not set a target that rewards it for asking less.
- Green appears only when the target is reached. A number that is merely good stays neutral.
- Every number has its period and its unit beside it.
- Failure reasons name something a person can fix: a tool, a limit, missing data. "Other" is not a reason.

## Example

See `patterns/examples/agents/PerformanceMetrics.tsx`.
