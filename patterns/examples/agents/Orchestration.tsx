import { AgentStatus, Button, Card, RunLog } from '@legend-ui/react';
import { Replay, useRun, type ScriptStep } from './sim';

// Three agents, one after the other. Each step names the agent as its tool and, as its output, what it hands on.
const SCRIPT: ScriptStep[] = [
  {
    id: 'scout',
    label: 'Find the unowned resources in eu-west-1',
    tool: 'Scout agent',
    input: 'reads the resource scan',
    output: 'Handed on: 3 resources with no owner',
  },
  {
    id: 'analyst',
    label: 'Work out who most likely owns each one',
    tool: 'Analyst agent',
    input: 'reads CloudTrail, git blame and tags',
    output: 'Handed on: 3 suggested owners, each with its evidence',
  },
  {
    id: 'messenger',
    label: 'Ask each suggested owner to confirm',
    tool: 'Messenger agent',
    input: 'sends 3 messages in Slack',
    output: 'Sent 3 messages',
  },
];

export function Orchestration({ play = false }: { play?: boolean }) {
  // The first two agents only read. The third sends messages, so the whole team waits for a person there.
  const run = useRun(SCRIPT, { play, at: 2, gate: (step) => step.id === 'messenger' });

  const steps = run.steps.map((step) =>
    step.state === 'approval'
      ? {
          ...step,
          action: (
            <>
              <Button size="sm" onClick={run.approve}>
                Let it send 3 messages
              </Button>
              <Button size="sm" kind="quiet" onClick={run.skip}>
                Don't send
              </Button>
            </>
          ),
        }
      : step,
  );

  const working = run.current && run.running ? run.current.tool : undefined;

  return (
    <>
      {run.finished ? (
        <AgentStatus label="Ownership team" state="idle" stateLabel="Finished">
          3 agents, all done. Nothing is running.
        </AgentStatus>
      ) : run.waiting ? (
        <AgentStatus label="Ownership team" state="waiting">
          3 agents. The Messenger agent is waiting for you; the other two are done.
        </AgentStatus>
      ) : (
        <AgentStatus
          label="Ownership team"
          state={working ? 'working' : 'paused'}
          action={
            run.running ? (
              <Button size="sm" onClick={run.pause}>
                Stop all
              </Button>
            ) : (
              <Button size="sm" onClick={run.resume}>
                Resume
              </Button>
            )
          }
        >
          3 agents. {working ? `The ${working} is working; the others wait their turn.` : 'All of them are stopped.'}
        </AgentStatus>
      )}
      <Card>
        <p className="lgd-strong">Who does what, in order</p>
        <RunLog label="Ownership team" steps={steps} />
      </Card>
      <Replay onReplay={run.start} />
    </>
  );
}
