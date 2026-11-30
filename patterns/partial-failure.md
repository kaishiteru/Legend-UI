# Partial failure

When some of a batch fails, say what worked, what did not, and what to do next.

## Recipe

1. Use a `Note`. Tone is `critical` if the person's goal was not met, `caution` if it mostly was.
2. The title counts the failures in plain words: "3 of 12 owners were not notified".
3. The body says what worked first ("9 messages were sent"), then why the rest failed, in words a person
   would use.
4. List the items that failed, so the person can see exactly which ones.
5. Offer the next step as a Button that acts only on the failures: "Try the 3 again".

## Rules

- Never report a partial failure as a success or as a total failure. Both are untrue.
- Do not undo the part that worked.
- No error codes in the title. Put a code in the body only if support will ask for it.
- Retrying must be safe to repeat: nothing that already worked is sent twice.

## Example

See `patterns/examples/PartialFailure.tsx`.
