# Self-correction

When an agent catches its own mistake and fixes it, keep the mistake, the fix and the second check in the log, so a corrected run is never passed off as a clean one.

## Recipe

1. Show the run as a `RunLog`. The check that caught the mistake stays "Failed", with what it reported as its `output`.
2. Add the fix as its own step, with the `stateLabel` "Corrected itself" and an `output` that says exactly what
   it changed and that nothing else was touched.
3. Follow it with the check again, as a separate step that reads "Done".
4. Under the log, sum up the correction in a `LeadList`: what found the mistake, what it was, what it is now,
   and how many corrections were used of how many are allowed.
5. The step that would apply the work still waits for a person.

## Rules

- A failed check is never rewritten to "Done". The log shows what happened, in order.
- Corrections are capped (two here). After that the agent stops and asks, as in Error recovery.
- A correction changes as little as it can and says so. A fix that rewrites everything is a new draft.
- Say what found the mistake: a tool, a test, or the agent rereading its own work. They deserve different trust.
- Having corrected itself does not earn the agent more freedom. What needed approval still does.

## Example

See `patterns/examples/agents/SelfCorrection.tsx`.
