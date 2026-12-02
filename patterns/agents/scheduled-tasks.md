# Scheduled tasks

Let people set an agent to run on a schedule, and always show when each task will next run, how its last run went, and one switch to pause it.

## Recipe

1. Give each scheduled task a `Card`: its name, then its schedule in words ("Every day at 09:00") and "Next
   run: tomorrow at 09:00".
2. Under that, say how the last run went: when, and what it did ("Found 3").
3. Add a `Toggle`, "Run on schedule". Off, the card says "Paused: it will not run".
4. Add a small "Run once now" Button, and say afterwards that the schedule is unchanged.
5. To add a task: a `Field` for what to do, a `Select` for how often and one for the time, with the time zone in
   the hint. Show "First run: …" before the "Schedule it" Button.

## Rules

- The next run is always on screen, as a day and a time. People should never have to work it out from a rule.
- A scheduled run has the same limits as a run started by hand. A schedule is not an approval.
- A step that needs approval still waits for it. The task says it is waiting; it does not skip the step or time out into a yes.
- Pausing keeps the task and its history. Deleting is a different, deliberate act.
- Say which time zone the times are in. "09:00" means nothing without it.

## Example

See `patterns/examples/agents/ScheduledTasks.tsx`.
