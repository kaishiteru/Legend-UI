# Agent marketplace

Let people browse ready-made agents, and before one is installed show who made it and exactly what it will be allowed to do.

## Recipe

1. Put a `SearchBar` above the list, and say how many agents match.
2. List the agents in a `RowList`. The `name` is the agent, the `detail` is what it does in one sentence, and the
   `meta` is who made it and whether they are verified.
3. Each row's `trailing` is a small "Install" Button, or a quiet "Remove" once installed.
4. Install opens a centred `Sheet` titled with the question: "Install Cost review agent?"
5. In the sheet, list what the agent will be allowed to do in a `LeadList`, one capability per row with its
   level as the lead: Always, Asks each time, Never.
6. The primary Button says what is being agreed to: "Install with these limits". Say that it installs switched off.

## Rules

- Nothing is installed from the list in one press. The limits are read first.
- The permissions shown are the ones enforced. An agent can't do after install what the sheet did not list.
- Say who made each agent, and whether that has been checked. "Not verified" is stated, not left blank.
- An installed agent is off until a person starts it, and its limits can be tightened but never widened by the agent.
- An agent that can do something irreversible says so in the sheet, in words, on that capability.

## Example

See `patterns/examples/agents/Marketplace.tsx`.
