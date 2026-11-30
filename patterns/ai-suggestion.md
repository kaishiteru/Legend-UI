# AI suggestion with evidence

Show what the AI suggests, how sure it is and why, and the clues it used. Then let a person decide.

## Recipe

1. Put the suggestion in a `Section` with `ai`. That adds the `AiLabel` beside the heading.
2. Name the suggestion first: the person, team or value, as a `Row`.
3. State the confidence in a word (High, Medium, Low) and explain it in one sentence. A percentage looks
   more exact than it is.
4. List the clues in a `LeadList`. The lead is the source; the text is what the source says.
5. End with the decision. One `primary` Button confirms, a `secondary` one picks something else.

## Rules

- The AI never applies its own suggestion. Nothing changes until a person presses the button.
- Every clue names its source. A clue with no source is an opinion; leave it out.
- If the confidence is Low, say what is missing. Do not hide the suggestion.
- No colour for confidence. It is not a status, and it does not need doing.

## Example

See `patterns/examples/AiSuggestion.tsx`.
