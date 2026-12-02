import { useState } from 'react';
import { Button, Card, RunLog, Slider } from '@legend-ui/react';
import { Replay, useRun, type ScriptStep } from './sim';

// The agent archives idle resources, cheapest first. What each one costs decides whether it may go ahead alone.
const RESOURCES = [
  { id: 'fn-resize-thumbs', cost: 3 },
  { id: 'logs-export-2023', cost: 96 },
  { id: 'vol-0a31f2', cost: 412 },
  { id: 'db-replica-7', cost: 1180 },
];

export function EscalationThresholds({ play = false }: { play?: boolean }) {
  const [line, setLine] = useState(100);
  const over = (cost: number) => cost > line;

  const script: ScriptStep[] = RESOURCES.map((resource) => ({
    id: resource.id,
    label: `Archive ${resource.id}`,
    input: over(resource.cost)
      ? `$${resource.cost.toLocaleString()} a month, over your $${line.toLocaleString()} line`
      : `$${resource.cost.toLocaleString()} a month, under your $${line.toLocaleString()} line`,
    output: 'Archived. It can be restored for 30 days.',
  }));

  // At rest the two cheap ones are done and the agent has stopped at the first one over the line.
  const run = useRun(script, { play, at: 2, gate: (_step, index) => over(RESOURCES[index].cost) });
  const alone = RESOURCES.filter((resource) => !over(resource.cost)).length;

  const steps = run.steps.map((step) =>
    step.state === 'approval'
      ? {
          ...step,
          action: (
            <>
              <Button size="sm" onClick={run.approve}>
                Approve this one
              </Button>
              <Button size="sm" kind="quiet" onClick={run.skip}>
                Skip
              </Button>
            </>
          ),
        }
      : step,
  );

  return (
    <>
      <Card>
        <Slider
          label="Ask me before archiving anything that costs more than"
          format={(value) => `$${value.toLocaleString()} a month`}
          min={0}
          max={1500}
          step={50}
          value={line}
          onChange={(next) => {
            setLine(next);
            run.start();
          }}
          hint="Below the line the agent acts by itself. Above it, it stops and asks, one resource at a time."
        />
        <p role="status">
          With the line at ${line.toLocaleString()}, the agent archives {alone} of {RESOURCES.length} by itself and asks about {RESOURCES.length - alone}.
        </p>
      </Card>
      <Card>
        <p className="lgd-strong">Archive idle resources</p>
        <RunLog label="Archive idle resources" steps={steps} />
      </Card>
      <Replay onReplay={run.start} />
    </>
  );
}
