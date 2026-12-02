# Agent orchestration

When several agents work on one job, show them as one run: who does what, in what order, what each hands to the next, and where the whole team waits for a person.

## Recipe

1. Put one `AgentStatus` above the run for the team as a whole: how many agents there are and which one is working.
2. Show the job as a single `RunLog`, one step per agent. The `label` is the agent's task and the `tool` is the
   agent's name.
3. Give each step's `input` what the agent reads or writes, and its `output` what it hands on: "Handed on: 3
   suggested owners, each with its evidence".
4. Where an agent would change something or reach other people, the step stops as "Needs approval" with Buttons
   that name the act: "Let it send 3 messages".
5. The team bar's `action` is "Stop all". When an agent waits for a person, the bar reads "Needs you".

## Rules

- However many agents there are, the person deals with one run, one status and one Stop.
- Every hand-off is written out. What one agent passes to the next is where mistakes travel.
- The limits belong to the job, not to each agent. An agent can't do through a teammate what it may not do itself.
- Name agents by what they do (Scout, Analyst, Messenger), not by model or version.
- If one agent fails, the run stops there and says which one and why. The others do not carry on with half the picture.

## Example

See `patterns/examples/agents/Orchestration.tsx`.
