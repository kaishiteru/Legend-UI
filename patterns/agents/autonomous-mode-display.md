# Autonomous mode display

While an agent runs without asking, keep one bar in view that says so, says how far it has got, and offers Stop.

## Recipe

1. Put an `AgentStatus` at the top of the view for as long as the run lasts, whatever else is on screen.
2. Set `state="working"` and say the mode in its `stateLabel`: "Working without asking".
3. In its detail line, name the task, give the count ("12 of 42 done") and say what it will not do: ask before each one.
4. Its one `action` is a small "Stop" Button.
5. When stopped, the bar reads "Stopped by you", says how far it got and offers "Resume". When finished, it says
   so and that nothing is running.

## Rules

- The bar is there for the whole run and gone, or idle, when the run is over. It never lingers as decoration.
- Stop is one press, from any screen the bar is on, and takes effect before the next action.
- The state is a written word. The running count changes quietly; only a change of state is announced.
- Working is neutral, not orange and not green. Orange is for what can be pressed; green is for a goal reached.
- Say what the agent will not ask about. "Working" alone hides that it is acting on its own.

## Example

See `patterns/examples/agents/AutonomousMode.tsx`.
