# Batch input processing

When several files or items go in at once, show each one's progress on its own, keep going when one fails, and end by saying exactly what was and was not taken in.

## Recipe

1. Name the batch and its size: "Read 5 cost reports".
2. Show overall progress on a `Meter` with the count written out: "3 of 5".
3. List every item in a `RunLog`: Done, Now, Next or Failed, with what happened as its `output`.
4. Offer "Pause" while it runs and "Carry on" when paused.
5. When one item fails, mark it "Failed" with the reason, and go on to the next.
6. At the end, if anything failed, say so in a critical `Note`: how many were read, which was not and why, and a
   Button to go on with the ones that were. An item left out is then marked "Skipped".

## Rules

- One bad item never stops the batch, and never passes as read. It is counted, named and explained.
- The end state says three numbers: how many went in, how many were read, how many were not.
- Going on without a failed item is the person's choice, and later answers say that it was left out.
- Each item's reason is specific to it. "5 files processed with errors" tells nobody what to fix.
- The order is the order the person gave. Do not reorder items to hide a slow or failing one.

## Example

See `patterns/examples/inputs/BatchInput.tsx`. The pattern Partial failure covers the end state in more detail.
