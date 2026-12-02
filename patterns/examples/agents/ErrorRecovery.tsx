import { useState } from 'react';
import { Button, Card, Note, Radio, RadioGroup, RunLog, type RunStep } from '@legend-ui/react';
import { Replay, useFrames } from './sim';

type Strategy = 'retry' | 'fallback' | 'stop';
type Resolution = 'fallback' | 'stopped' | null;

/** One moment of the run: where the failing step stands, and whether the agent has handed over. */
interface Moment {
  scan: RunStep['state'];
  cost: Pick<RunStep, 'state' | 'stateLabel' | 'output'>;
  report: RunStep['state'];
  ask?: string;
}

const TIMEOUT = 'The cost report did not answer within 30 seconds.';
const START: Moment = { scan: 'now', cost: { state: 'next' }, report: 'next' };
const FIRST_TRY: Moment = { scan: 'done', cost: { state: 'now' }, report: 'next' };
const WITH_FALLBACK: Moment = {
  scan: 'done',
  cost: { state: 'done', stateLabel: 'Done with fallback', output: "Used yesterday's cost report, saved at 09:00. Today's figures may differ." },
  report: 'done',
};
const STOPPED: Moment = { scan: 'done', cost: { state: 'failed', output: TIMEOUT }, report: 'skipped' };

// What the agent does after the first failure depends on the strategy the person chose beforehand.
const MOMENTS: Record<Strategy, Moment[]> = {
  retry: [
    START,
    FIRST_TRY,
    { scan: 'done', cost: { state: 'now', stateLabel: 'Retry 2 of 3' }, report: 'next' },
    { scan: 'done', cost: { state: 'now', stateLabel: 'Retry 3 of 3' }, report: 'next' },
    { scan: 'done', cost: { state: 'failed', stateLabel: 'Failed 3 times', output: TIMEOUT }, report: 'next', ask: 'The cost report failed 3 times' },
  ],
  fallback: [START, FIRST_TRY, { ...WITH_FALLBACK, report: 'now' }, WITH_FALLBACK],
  stop: [START, FIRST_TRY, { scan: 'done', cost: { state: 'failed', output: TIMEOUT }, report: 'next', ask: 'The cost report failed' }],
};

export function ErrorRecovery({ play = false }: { play?: boolean }) {
  const [strategy, setStrategy] = useState<Strategy>('retry');
  const [resolution, setResolution] = useState<Resolution>(null);
  const moments = MOMENTS[strategy];
  // At rest the retries are used up and the agent has handed over, which is where a person comes in.
  const frames = useFrames(moments.length, { play });
  const moment = resolution === 'fallback' ? WITH_FALLBACK : resolution === 'stopped' ? STOPPED : moments[Math.min(frames.frame, moments.length - 1)];

  const steps: RunStep[] = [
    { id: 'scan', label: 'List the unowned resources', state: moment.scan, output: '3 resources' },
    { id: 'cost', label: 'Look up what each one costs', tool: 'Cost report', input: 'month = March', ...moment.cost },
    { id: 'report', label: 'Write the report', state: moment.report, output: moment === WITH_FALLBACK ? "Report written, marked as using yesterday's costs" : 'Report written' },
  ];

  function restart(next: Strategy = strategy) {
    setStrategy(next);
    setResolution(null);
    frames.go(0);
  }

  return (
    <>
      <Card>
        <RadioGroup
          label="When a tool fails"
          value={strategy}
          onChange={(next) => restart(next as Strategy)}
          hint="Chosen before the run. The agent follows it and never picks a different one by itself."
        >
          <Radio value="retry" label="Retry up to 3 times, then ask me" />
          <Radio value="fallback" label="Use the last saved result, and say so" />
          <Radio value="stop" label="Stop and ask me straight away" />
        </RadioGroup>
      </Card>
      <Card>
        <p className="lgd-strong">Report the cost of unowned resources</p>
        <RunLog label="Report the cost of unowned resources" steps={steps} />
      </Card>
      {moment.ask && !resolution ? (
        <Note tone="critical" title={moment.ask} role="alert">
          <p>{TIMEOUT} The list of resources is safe; nothing was changed. What should the agent do?</p>
          <div className="lgd-actions">
            <Button onClick={() => frames.go(strategy === 'retry' ? 2 : 1)}>Try again</Button>
            <Button onClick={() => setResolution('fallback')}>Use yesterday's figures</Button>
            <Button kind="quiet" onClick={() => setResolution('stopped')}>
              Stop here
            </Button>
          </div>
        </Note>
      ) : null}
      {moment === WITH_FALLBACK ? <p role="status">Finished with a fallback. The report says its costs are from yesterday.</p> : null}
      {resolution === 'stopped' ? <p role="status">Stopped. The report was not written. Nothing was changed.</p> : null}
      <Replay onReplay={() => restart()} />
    </>
  );
}
