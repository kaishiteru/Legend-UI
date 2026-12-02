# Human in the loop

Before an agent does something that reaches other people or can't be undone, stop it, show exactly what it is about to do, and wait for a person.

## Recipe

1. Show the run as a `RunLog`. The step that needs a person reads "Needs approval", and the steps after it "Next".
2. Under the log, show what is about to happen in full: who it goes to and where in a `LeadList`, and the content
   itself in a `TextArea` the person can edit.
3. Say in one line that nothing happens until they approve.
4. The primary Button names the act and its target: "Send to Dana Okafor". The other Button declines: "Don't send".
5. Afterwards the step reads "Done" or "Skipped", and a line with `role="status"` says what happened.

## Rules

- The agent waits for as long as it takes. No timeout approves on the person's behalf.
- What is approved is what is shown. If the person edits the content, the edited version is what goes.
- Declining is as easy as approving, and costs nothing: the run carries on without that step or ends.
- The button never says "OK" or "Confirm". It says what will happen.
- One approval covers one act. It does not make the next message go out unasked.

## Example

See `patterns/examples/agents/HumanInTheLoop.tsx`.
