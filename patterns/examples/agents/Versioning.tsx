import { useState } from 'react';
import { Button, Card, LeadList, LeadRow, Slider, Table, Toast } from '@legend-ui/react';

// The runs each version has had so far in the test, and how they went.
const STABLE = { id: 'v2.1', name: 'v2.1', success: 94, cost: 0.42 };
const BETA = { id: 'v2.2', name: 'v2.2 beta', success: 97, cost: 0.51 };
const RUNS = 400;
const ENOUGH = 40;

export function Versioning() {
  const [share, setShare] = useState(10);
  const [live, setLive] = useState<'v2.1' | 'v2.2'>('v2.1');
  const [testing, setTesting] = useState(true);
  const [toast, setToast] = useState(false);
  const betaRuns = Math.round((RUNS * share) / 100);
  const enough = betaRuns >= ENOUGH;

  const rows = [
    {
      id: STABLE.id,
      version: STABLE.name,
      role: live === 'v2.1' ? 'Default' : 'Previous',
      runs: testing ? RUNS - betaRuns : live === 'v2.1' ? RUNS : 0,
      success: STABLE.success,
      cost: STABLE.cost,
    },
    {
      id: BETA.id,
      version: BETA.name,
      role: live === 'v2.2' ? 'Default' : testing ? 'On trial' : 'Not in use',
      runs: testing ? betaRuns : live === 'v2.2' ? RUNS : 0,
      success: BETA.success,
      cost: BETA.cost,
    },
  ];

  return (
    <>
      <Card>
        <p className="lgd-strong">Ops agent: versions</p>
        <Card flush>
          <LeadList>
            <LeadRow lead="v2.1">The default. Asks before every message.</LeadRow>
            <LeadRow lead="v2.2 beta">Groups messages to the same owner into one. Otherwise the same limits.</LeadRow>
          </LeadList>
        </Card>
        {testing ? (
          <Slider
            label="Send to v2.2 beta"
            unit="% of runs"
            min={0}
            max={50}
            step={5}
            value={share}
            onChange={setShare}
            hint="The rest stay on v2.1. Capped at half while it is a beta."
          />
        ) : null}
      </Card>
      <Table
        label="Versions compared over the last 400 runs"
        columns={[
          { key: 'version', label: 'Version' },
          { key: 'role', label: 'Role' },
          { key: 'runs', label: 'Runs', numeric: true },
          { key: 'success', label: 'Finished without a failure (%)', numeric: true },
          { key: 'cost', label: 'Cost a run ($)', numeric: true, render: (row) => row.cost.toFixed(2) },
        ]}
        rows={rows}
      />
      {testing ? (
        <p role="status">
          {enough
            ? `v2.2 beta has ${betaRuns} runs: enough to compare. It fails less often (${BETA.success}% against ${STABLE.success}%) and costs $${(BETA.cost - STABLE.cost).toFixed(2)} more a run.`
            : `v2.2 beta has ${betaRuns} runs. That is too few to tell the versions apart; wait for ${ENOUGH}.`}
        </p>
      ) : (
        <p role="status">{live === 'v2.2' ? 'v2.2 is the default for every run. v2.1 is kept, and you can go back to it.' : 'The trial has stopped. Every run uses v2.1.'}</p>
      )}
      <div className="lgd-actions">
        {testing ? (
          <>
            <Button
              kind="primary"
              disabled={!enough}
              onClick={() => {
                setLive('v2.2');
                setTesting(false);
                setToast(true);
              }}
            >
              Make v2.2 the default
            </Button>
            <Button onClick={() => setTesting(false)}>Stop the trial</Button>
          </>
        ) : (
          <Button
            onClick={() => {
              setLive('v2.1');
              setTesting(true);
            }}
          >
            {live === 'v2.2' ? 'Go back to v2.1' : 'Start the trial again'}
          </Button>
        )}
      </div>
      <Toast
        open={toast}
        onDismiss={() => setToast(false)}
        onUndo={() => {
          setLive('v2.1');
          setTesting(true);
        }}
      >
        v2.2 is now the default
      </Toast>
    </>
  );
}
