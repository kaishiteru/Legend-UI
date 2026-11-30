# Empty and done states

An empty list and a finished list look alike but mean different things. Green appears only when the goal is reached.

## Recipe

- **Empty (nothing yet):** neutral text. Say why it is empty and what will fill it: "No resources scanned
  yet. The first scan finishes in about 10 minutes." Offer the one action that helps, if there is one.
- **Done (goal reached):** a `success` Badge with the outcome as its heading, and the number that proves
  it: "All 42 resources have an owner". Nothing more to press.
- **No results (a filter hides everything):** neutral text and a way out: "No resources match. Clear
  filters."

## Rules

- Green is for a goal reached, not for "nothing is wrong" and not for an empty list.
- No illustrations, no celebration. State the fact and stop.
- Keep the page skeleton. The `PageHead` and `Section` headings stay, so the screen does not jump.

## Example

See `patterns/examples/EmptyAndDone.tsx`.
