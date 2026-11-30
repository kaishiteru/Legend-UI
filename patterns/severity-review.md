# Severity review

Rules rank. AI explains. A person can overrule, with a reason.

## Recipe

1. Show the severity as a `Badge` only when it needs action (`critical` or `caution`). Otherwise write it
   as plain text.
2. Say which rule set it: "Rule: public bucket with personal data". Rules decide severity, never the AI.
3. Put the AI's explanation in a `Section` with `ai`. It explains the rule in this case; it does not
   change the ranking.
4. Offer "Change severity". It opens a `Sheet` with `Segments` for the new level and a `TextArea` for
   the reason.
5. The reason is required. If it is empty, say so in the field's `error` and keep the sheet open.
6. After saving, show who overruled, the new level and the reason, next to the original rule.

## Rules

- The original ranking stays visible after an overrule. Nothing is rewritten.
- An overrule can be changed again, so it needs no ConfirmSheet.
- Three levels at most. More than that and people stop agreeing on what each one means.

## Example

See `patterns/examples/SeverityReview.tsx`.
