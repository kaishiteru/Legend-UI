# Ownership hand-off

Ask someone whether a thing is theirs, let them answer in one tap, and record both sides.

## Recipe

1. Ask one question that names the thing: "Is vol-0a31f2 yours?"
2. Offer the two answers as buttons that say what they mean: "Yes, it's mine" and "No, not mine".
   "Yes" is the `primary` action; "No" is `secondary`.
3. When they answer, replace the question with the record. Do not leave the buttons on screen.
4. Record both sides in a `LeadList`: who asked and when, who answered and when, and what they said.
5. Accepting ownership can be taken back, so show a `Toast` with Undo. Do not ask "Are you sure?"

## Rules

- One tap answers. No form, no reason required to say yes.
- "No" is an answer, not a failure. Record it in neutral text and move on to the next candidate.
- The record is permanent and shows names and times, so anyone can see how the owner was decided.

## Example

See `patterns/examples/OwnershipHandoff.tsx`.
