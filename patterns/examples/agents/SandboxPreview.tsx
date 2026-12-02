import { useState } from 'react';
import { Button, Card, LeadList, LeadRow, RunLog, type RunStep } from '@legend-ui/react';
import { Replay, useRun, type ScriptStep } from './sim';

// Each step names the tool it would use and exactly what it would write. That is the side effect.
const SCRIPT: ScriptStep[] = [
  { id: 'tag', label: 'Tag vol-0a31f2 with its owner', tool: 'Tags', input: 'Owner = dana.okafor', output: 'Tag added to vol-0a31f2' },
  {
    id: 'post',
    label: 'Tell the Payments team',
    tool: 'Slack',
    input: '#payments: "Dana Okafor now owns vol-0a31f2"',
    output: 'Posted in #payments',
  },
  { id: 'remind', label: 'Remind Dana to review it', tool: 'Calendar', input: 'Dana Okafor, 30 days from today', output: 'Reminder created for 2 April' },
];

type Phase = 'preview' | 'real' | 'cancelled';

export function SandboxPreview() {
  const [phase, setPhase] = useState<Phase>('preview');
  const run = useRun(SCRIPT, { play: false, at: 0 });

  // In the dry run nothing has a state of its own yet: every step is only what would happen.
  const planned: RunStep[] = SCRIPT.map((step) => ({ ...step, output: undefined, state: 'next', stateLabel: 'Would run' }));

  return (
    <>
      <Card>
        <p className="lgd-strong">{phase === 'real' ? 'Running for real' : 'Dry run: record Dana Okafor as owner of vol-0a31f2'}</p>
        {phase === 'preview' ? <p>3 steps planned. This is a preview: nothing changes until you run it for real.</p> : null}
        <RunLog label="Record the owner of vol-0a31f2" steps={phase === 'real' ? run.steps : planned} />
      </Card>
      {phase === 'preview' ? (
        <Card>
          <p className="lgd-strong">What running it will change</p>
          <Card flush>
            <LeadList>
              <LeadRow lead="Changes">1 tag on vol-0a31f2. Can be removed.</LeadRow>
              <LeadRow lead="Sends">1 message to #payments. Can't be taken back.</LeadRow>
              <LeadRow lead="Creates">1 calendar reminder for Dana Okafor. Can be deleted.</LeadRow>
              <LeadRow lead="Leaves">Everything else. No other resource is touched.</LeadRow>
            </LeadList>
          </Card>
          <div className="lgd-actions">
            <Button
              kind="primary"
              onClick={() => {
                setPhase('real');
                run.start();
              }}
            >
              Run these 3 steps for real
            </Button>
            <Button onClick={() => setPhase('cancelled')}>Don't run</Button>
          </div>
        </Card>
      ) : null}
      {phase === 'real' && run.finished ? <p role="status">Ran for real. 1 tag changed, 1 message sent, 1 reminder created, as previewed.</p> : null}
      {phase === 'cancelled' ? <p role="status">Not run. Nothing was changed.</p> : null}
      <Replay onReplay={() => setPhase('preview')} />
    </>
  );
}
