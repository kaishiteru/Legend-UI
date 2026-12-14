# Writing

The words on a screen are part of its design. Legend UI is calm and exact, and its words are too. These rules cover every word a person reads in the interface: labels, buttons, messages and states.

## Voice

Plain, exact and calm.

- Say what happened, then what to do next. Leave out how the product feels about it.
- Write to the person as "you". The interface itself never says "I" or "we". An assistant's own chat message may.
- No "please", "sorry", "oops" or "successfully", and no exclamation marks.
- Use the short common word: "use", not "utilise"; "about", not "approximately".
- Never blame the person. "That file is over 10 MB", not "You uploaded a file that is too large".

## Capitals and punctuation

- Sentence case everywhere: headings, buttons, labels, tabs and menu items. Capitals are for the first word and for names.
- A full sentence ends with a full stop. A label, a button and a heading do not.
- The ellipsis is one character, "…", and it means one thing: this is still working. "Reading it…"
- Write "such as" and "and so on". Do not write "e.g.", "i.e." or "etc."
- Contractions are fine: "can't", "don't", "isn't".
- No em dashes. Use a comma, a colon or a full stop.

## One name for one thing

Pick the word from this table and use it every time. A second word for the same thing reads as a second thing.

| Use | For | Not |
|---|---|---|
| person, people, or their role | whoever is using the product | user |
| AI | the label on anything AI wrote | bot, smart, magic |
| the assistant | AI that answers in a chat | the AI, the bot |
| the agent | AI that takes actions | the AI, the bot |
| Delete | gone for good | Remove, Erase |
| Remove | taken out of this list; the thing still exists | Delete |
| Cancel | stop before anything happens | Back, No |
| Close | shut a view; nothing is lost | Cancel, Done |
| Undo | take back what was just done | Revert, Restore |
| Stop | end something that is running | Cancel, Abort |
| Approve | let an agent's step go ahead | Accept, OK |
| Sources | where an AI answer came from | References, Citations |

## Buttons and links

- Start with the verb, then name what it acts on, with the count: "Delete 2 volumes", "Use this file".
- Never "OK", "Yes", "No", "Submit", "Confirm" or "Click here". The label must make sense read on its own.
- Keep the words the same along the way: the button says "Delete vol-0a31f2", the sheet's title says it, and the toast says "vol-0a31f2 deleted".
- The way out of a sheet says what it keeps when that helps: "Keep it", "Not now". "Cancel" is fine when nothing has changed.
- A link names where it goes: "Read the rules", not "Learn more".

## Headings

- A heading says what the section is about in the reader's words: "Needs an owner", not "Overview".
- No eyebrow above a heading unless it says something the heading does not, such as which product or step this is.
- Do not number sections for decoration. Number them when the order is the point.

## States

- **Empty.** Say what will show here and how to start. "No snapshots yet. Take one before you resize a volume."
- **Working.** Name the work when you know it: "Reading it…", "Writing an answer…". Use "Working…" only when you don't.
- **Done.** Say what is now true, in the past tense: "Attached.", "4 snapshots deleted". Offer Undo when it can be taken back.
- **Error.** Say what happened, why if it is known, and what to do next. Name the thing that failed. An error code may follow the sentence; it never replaces it.
- **Partly done.** Give the numbers: how many went in, how many worked, how many did not, and which. "4 of 5 files are ready. cost-report-q1.csv was left out."

## Numbers, dates and units

- Write numbers as digits, including small ones: "4 of 5 files", "1 line drawn".
- Make the noun agree: "1 file", "2 files". Never "file(s)".
- A space before a unit, none before a percent sign or after a currency sign: 24 KB, 500 GB, 40%, $412.
- A comma in thousands: $1,180.
- Time is 24-hour with a leading zero: 09:14.
- A date is the day then the month, written out: 3 March. Add the year only when it is not this year.
- For something recent, say how long ago: "12 days ago".
- Numbers in a column use `lgd-tabular`, so they line up.

## AI text

- Anything AI wrote carries the AiLabel and its sources (rule 7).
- Word a reading as a reading: "Read your drawing as a circle round vol-0a31f2", not "You circled vol-0a31f2".
- Say what was not read, not checked or not known. "Nothing was skipped. All 412 rows were read."
- A suggestion is offered, not announced: "Suggested owner: platform-team", with the reason beside it.

## Checks

- `legend/vague-label` rejects a Button, LinkButton or sheet label that is only "OK", "Yes", "No", "Submit", "Confirm", "Proceed", "Click here", "Here" or "More".
- The rest is checked by review. The patterns in `patterns/` show these rules in use.
