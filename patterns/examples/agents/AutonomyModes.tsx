import { useState } from 'react';
import { Button, Card, RunLog, Segments } from '@legend-ui/react';
import { Replay, useRun, type ScriptStep } from './sim';

type Mode = 'suggest' | 'ask' | 'act';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'suggest', label: 'Suggest' },
  { value: 'ask', label: 'Ask first' },
  { value: 'act', label: 'Act' },
];

const MEANING: Record<Mode, string> = {
  suggest: 'The agent lists what it would do. Nothing runs until you run it, one step at a time.',
  ask: 'The agent works by itself, but stops and asks before any step that changes something.',
  act: 'The agent does everything it can undo. It still asks before a step that can\'t be taken back.',
};

// What each step does to the world decides when the agent has to stop.
const SCRIPT: Array<ScriptStep & { effect: 'reads' | 'changes' | 'final' }> = [
  { id: 'find', label: 'Find who most likely owns vol-0a31f2', effect: 'reads', output: 'Dana Okafor, Payments' },
  { id: 'draft', label: 'Draft a note asking her to confirm', effect: 'reads', output: 'Draft ready' },
  { id: 'tag', label: 'Tag vol-0a31f2 as "owner asked"', effect: 'changes', output: 'Tag added. It can be removed.' },
  { id: 'send', label: 'Send the note to Dana Okafor', effect: 'final', output: 'Sent to #payments' },
];

const stops = (mode: Mode, effect: (typeof SCRIPT)[number]['effect']) =>
  mode === 'suggest' || (mode === 'ask' && effect !== 'reads') || (mode === 'act' && effect === 'final');

export function AutonomyModes({ play = false }: { play?: boolean }) {
  const [mode, setMode] = useState<Mode>('ask');
  // At rest, in "Ask first", the agent has read and drafted and is waiting at the first step that changes something.
  const run = useRun(SCRIPT, { play, at: 2, gate: (_step, index) => stops(mode, SCRIPT[index].effect) });

  const steps = run.steps.map((step) =>
    step.state === 'approval'
      ? {
          ...step,
          stateLabel: mode === 'suggest' ? 'Suggested' : undefined,
          action: (
            <>
              <Button size="sm" onClick={run.approve}>
                {mode === 'suggest' ? 'Run this step' : 'Approve'}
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
        <div>
          <Segments
            label="The agent may"
            options={MODES}
            value={mode}
            onChange={(next) => {
              setMode(next);
              run.start();
            }}
          />
        </div>
        <p>{MEANING[mode]}</p>
      </Card>
      <Card>
        <p className="lgd-strong">Claim vol-0a31f2</p>
        <RunLog label="Claim vol-0a31f2" steps={steps} />
      </Card>
      {run.finished ? <p role="status">The run is finished. Change the mode to see where the agent stops.</p> : null}
      <Replay onReplay={run.start} />
    </>
  );
}
