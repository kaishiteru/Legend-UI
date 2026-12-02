# Per-action autonomy

Set what an agent may do one capability at a time (read, tag, message, delete) instead of one switch for the whole app.

## Recipe

1. List the agent's capabilities, from harmless to irreversible. Give each a `Select`: Always allow, Ask each
   time, Never allow.
2. Under each one, a `hint` says what is at stake: "Changes nothing", "Can be undone", "Can't be taken back".
3. Offer only the levels a capability may have. One that can't be undone never offers "Always allow"; one that
   must stay with people is fixed on "Never allow".
4. Show the effect at once: preview a real task as a `RunLog`, each step marked "Runs by itself", "Will ask
   you" or "Blocked".
5. Start on the cautious side: reading is allowed, everything that changes something asks.

## Rules

- Capabilities are named by what they do to the world, not by the tool behind them.
- The riskiest level a capability may have is set by the product, not by the person in a hurry.
- A blocked step is shown as blocked in the preview. The agent never drops it silently or finds another way.
- Settings apply to runs that start afterwards. Changing them does not approve a step that is already waiting.
- Say who the settings cover: this person, this project or everyone. A wider scope is a separate choice.

## Example

See `patterns/examples/agents/PerActionAutonomy.tsx`.
