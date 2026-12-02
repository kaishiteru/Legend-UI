# Conditional logic and branching

Show a condition as a question with a path for every answer, and let people try a real case to see which way it would go before anything runs.

## Recipe

1. In the `Flow`, give the split a `condition` node whose `label` is a question with a number in it: "Does it
   cost more than $100 a month?"
2. Give it one branch for every answer, each headed by the answer: "Yes", "No". Each branch ends in an `end` node.
3. Let people set the condition's value with a control that matches it, such as a `Slider` for an amount.
4. Add a `Select` labelled "Try it on" with real cases. Mark the nodes that case would pass through with
   `mark="Goes here"`.
5. Say the result in words as well, in a line with `role="status"`: which path, and what happens on it.

## Rules

- Every condition has a path for every answer. A missing "No" is a flow that silently does nothing.
- The condition is a question a person could answer by looking: a number, a date, a yes or no. Not a score.
- Trying a case runs nothing. Say so beside the control.
- The marked path is shown by a heavier edge and by words, never by colour.
- If a branch ends by doing something that can't be undone, it stops for approval, whichever way the condition went.

## Example

See `patterns/examples/agents/ConditionalLogic.tsx`.
