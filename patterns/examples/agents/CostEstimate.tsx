import { useState } from 'react';
import { Button, Card, LeadList, LeadRow, Meter, Note, RunLog, Segments } from '@legend-ui/react';
import { Replay, useRun, type ScriptStep } from './sim';

type Scope = 'one' | 'three' | 'all';

const SCOPES: ReadonlyArray<{ value: Scope; label: string }> = [
  { value: 'one', label: '1 account' },
  { value: 'three', label: '3 accounts' },
  { value: 'all', label: 'All 12' },
];

// What the job is expected to use at each size, and what it turns out to use in the simulation.
const ESTIMATES: Record<Scope, { resources: number; cost: number; low: number; high: number; minutes: number; tokens: string; actual: number }> = {
  one: { resources: 410, cost: 0.14, low: 0.1, high: 0.2, minutes: 1, tokens: '70,000', actual: 0.13 },
  three: { resources: 1240, cost: 0.42, low: 0.3, high: 0.6, minutes: 4, tokens: '210,000', actual: 0.39 },
  all: { resources: 8400, cost: 2.84, low: 2.1, high: 3.9, minutes: 26, tokens: '1.4 million', actual: 2.71 },
};

const CAP = 2;
const money = (value: number) => `$${value.toFixed(2)}`;

const SCRIPT: ScriptStep[] = [
  { id: 'scan', label: 'Scan the accounts for resources with no owner', output: 'Scan finished' },
  { id: 'match', label: 'Match each one to its most likely owner', output: 'Owners suggested' },
  { id: 'report', label: 'Write the report', output: 'Report ready' },
];

export function CostEstimate() {
  const [scope, setScope] = useState<Scope>('three');
  const [started, setStarted] = useState(false);
  const run = useRun(SCRIPT, { play: false, at: 0 });
  const estimate = ESTIMATES[scope];
  const over = estimate.cost > CAP;

  return (
    <>
      <Card>
        <p className="lgd-strong">Before you run: find owners for unowned resources</p>
        <div>
          <Segments
            label="Scan"
            options={SCOPES}
            value={scope}
            onChange={(next) => {
              setScope(next);
              setStarted(false);
            }}
          />
        </div>
        <Card flush>
          <LeadList>
            <LeadRow lead="Cost">
              About {money(estimate.cost)}, between {money(estimate.low)} and {money(estimate.high)}
            </LeadRow>
            <LeadRow lead="Time">About {estimate.minutes} {estimate.minutes === 1 ? 'minute' : 'minutes'}</LeadRow>
            <LeadRow lead="Size">
              {estimate.resources.toLocaleString()} resources, about {estimate.tokens} tokens
            </LeadRow>
          </LeadList>
        </Card>
        <Meter
          label={`Share of your ${money(CAP)} cap for one run`}
          value={Math.min(estimate.cost, CAP)}
          max={CAP}
          valueText={over ? `${money(estimate.cost - CAP)} over` : `${money(estimate.cost)} of ${money(CAP)}`}
        />
        {over ? (
          <Note title={`This is about ${money(estimate.cost - CAP)} over your cap`}>
            <p>The agent will not start a run it expects to go over. Scan fewer accounts, or ask an admin to raise the cap.</p>
          </Note>
        ) : null}
        {started ? null : (
          <div className="lgd-actions">
            <Button
              kind="primary"
              disabled={over}
              onClick={() => {
                setStarted(true);
                run.start();
              }}
            >
              Run for about {money(estimate.cost)}
            </Button>
          </div>
        )}
      </Card>
      {started ? (
        <Card>
          <RunLog label="Find owners for unowned resources" steps={run.steps} />
          {run.finished ? (
            <p role="status">
              Finished. It cost {money(estimate.actual)}, inside the estimate of {money(estimate.low)} to {money(estimate.high)}.
            </p>
          ) : null}
        </Card>
      ) : null}
      <Replay
        onReplay={() => {
          setScope('three');
          setStarted(false);
        }}
      />
    </>
  );
}
