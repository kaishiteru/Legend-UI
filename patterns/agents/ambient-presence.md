# Ambient presence

Show an agent's state as a small chip by the app's header, so people can tell from any screen whether it is idle, working or waiting for them.

## Recipe

1. Put an `AgentStatus` with `size="sm"` directly under the app's header, on every page. Do not put it only in
   a `TopNav`'s `actions`: those fold into the menu on a phone, and the chip must show at every width.
2. Give it the agent's name and one of three states: `idle`, `working` or `waiting` ("Needs you").
3. Pass the detail as its children. In the small size it is not shown, but screen readers still read it.
4. Only when it needs the person, add one small `action`, "Review", that goes to what it is waiting for.
5. For a long unattended run, add the full-size bar on the page as well. See Autonomous mode display.

## Rules

- The chip sits at the edge of attention. It does not move, grow, pulse or cover content.
- Three states are enough. More than that and people stop being able to read it at a glance.
- "Needs you" is the only state with a colour (yellow) and the only one with a button.
- The chip never asks its question itself. It points to where the question is.
- If no agent can act in this app right now, show no chip at all.

## Example

See `patterns/examples/agents/AmbientPresence.tsx`.
