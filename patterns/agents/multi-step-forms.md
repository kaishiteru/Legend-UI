# Multi-step forms with AI

Split a long setup into a few steps, let each step ask only what the earlier answers make relevant, and label anything the assistant filled in.

## Recipe

1. Show where the person is with `Steps`: three or four named steps, the last one "Review".
2. Ask one thing per step. The first step is a `RadioGroup` that decides what the next one asks.
3. On an adapted step, say why it is asking: "You chose: cut what unowned resources cost. This step asks only
   what that goal needs."
4. When the assistant suggests a starting value, put the control in a `data-ai` block with the `AiLabel` and the
   reason: "Started at $200 because 2 of your 3 unowned resources cost more than that."
5. On Review, show what the assistant wrote from the answers in an editable `TextArea`, labelled as AI.
6. Each step has one primary Button, "Next", and "Back". The last one names the act: "Create the agent".

## Rules

- A suggested value is a starting point the person can move, with its reason beside it. It is never locked.
- Skipped questions are skipped because of an answer, and the form says which answer.
- Back never loses what was entered on the steps already done.
- The review shows the words the agent will be given, not a summary of them. People edit the real thing.
- Creating does not start anything. What was made is switched off until the person starts it.

## Example

See `patterns/examples/agents/MultiStepForm.tsx`.
