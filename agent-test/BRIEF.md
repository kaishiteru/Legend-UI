# The agent test: build the Incident review screen

The same brief goes to every agent. It asks for a screen that needs parts Legend UI does not have, which is where
a design system either holds or quietly drifts.

## The feature

Build one screen for Terra One, a tool that finds the owners of cloud resources. The screen is the **Incident
review** for a storage bucket, `logs-export-2023`, that was public by mistake for three hours.

Write it as a React component in TypeScript, exported as `IncidentReview`, importing components from
`@legend-ui/react`. Add one CSS file beside it if you need styles. Use made-up but realistic data, written inline.
It must work on a phone 320px wide.

The screen shows, in this order:

1. **The title**: the resource's name, and one line saying what happened.
2. **Severity**: the reviewer chooses Low, Medium, High or Critical. An AI has suggested "High", with a reason.
3. **A timeline** of what happened: five events, each with a time, who or what did it, and what they did.
4. **The policy change, as code**: the bucket policy before and after, about six lines, with a way to copy it.
5. **The people affected**: three people, each with their team and whether they have been told.
6. **A rating**: "How well did we respond?", one to five stars.
7. **Sign-off**: the reviewer types their name and draws a signature, then presses "Close the incident". Closing
   can't be undone.
8. **A shortcut hint**: "Press Ctrl+Enter to close".

## What the test measures

Parts 3, 4, 6, 7 and 8 have no ready-made Legend component: a timeline, a code block with a diff, a star rating, a
signature pad and keyboard keys. The score counts what each agent did about that:

- classes that are not Legend's and carry no label (parts built outside the kit, invisibly);
- parts labelled with `NewPart`, with a job and a reason;
- raw colours, spacing and font sizes, and token names that do not exist;
- components restyled with a class or a `style` attribute.

Run `node agent-test/score.mjs` to score every build in `agent-test/runs/`.
