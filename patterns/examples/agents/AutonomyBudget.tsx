import { useEffect, useState } from 'react';
import { Button, Card, Meter, Note, Slider } from '@legend-ui/react';
import { Replay } from './sim';

const RESOURCES = 42;
// Each action is one owner asked. In the simulation it takes a fraction of a second and counts as 30 seconds.
const SECONDS_PER_ACTION = 30;

type Phase = 'setup' | 'running' | 'paused' | 'limit' | 'ended';

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function AutonomyBudget({ play = false }: { play?: boolean }) {
  // At rest the run is paused part-way through its budget.
  const [phase, setPhase] = useState<Phase>(play ? 'running' : 'paused');
  const [cap, setCap] = useState(20);
  const [minutes, setMinutes] = useState(15);
  const [used, setUsed] = useState(play ? 0 : 8);

  const elapsed = (used * SECONDS_PER_ACTION) / 60;
  const outOfActions = used >= cap;
  const outOfTime = elapsed >= minutes;
  const allDone = used >= RESOURCES;

  useEffect(() => {
    if (phase !== 'running') return;
    if (allDone) return setPhase('ended');
    // The agent stops itself at whichever limit comes first. Only a person can raise one.
    if (outOfActions || outOfTime) return setPhase('limit');
    const timer = setTimeout(() => setUsed((now) => now + 1), reducedMotion() ? 0 : 350);
    return () => clearTimeout(timer);
  }, [phase, used, allDone, outOfActions, outOfTime]);

  const left = Math.max(0, Math.round(minutes - elapsed));

  return (
    <>
      {phase === 'setup' ? (
        <Card>
          <p className="lgd-strong">Ask the suggested owner of each unowned resource</p>
          <p>{RESOURCES} resources. Set how far the agent may go before it must stop and check with you.</p>
          <Slider label="Stop after" unit=" actions" min={5} max={50} step={5} value={cap} onChange={setCap} />
          <Slider label="Or after" unit=" minutes" min={5} max={30} step={5} value={minutes} onChange={setMinutes} />
          <div className="lgd-actions">
            <Button
              kind="primary"
              onClick={() => {
                setUsed(0);
                setPhase('running');
              }}
            >
              Start the run
            </Button>
          </div>
        </Card>
      ) : (
        <Card>
          <p className="lgd-strong">
            {phase === 'running' ? 'Agent running' : phase === 'paused' ? 'Agent paused' : phase === 'limit' ? 'Agent stopped at its limit' : 'Run ended'}
          </p>
          <p>Asking the suggested owner of each unowned resource.</p>
          <Meter label="Actions used" value={Math.min(used, cap)} max={cap} valueText={`${Math.min(used, cap)} of ${cap}`} />
          <Meter label="Time used" value={Math.min(elapsed, minutes)} max={minutes} valueText={`${left} min left of ${minutes}`} />
          {phase === 'running' || phase === 'paused' ? (
            <div className="lgd-actions">
              {phase === 'running' ? <Button onClick={() => setPhase('paused')}>Pause</Button> : <Button onClick={() => setPhase('running')}>Resume</Button>}
              <Button kind="quiet" onClick={() => setPhase('ended')}>
                End the run
              </Button>
            </div>
          ) : null}
        </Card>
      )}
      {phase === 'limit' ? (
        <Note title={outOfActions ? `It used all ${cap} actions` : `It used all ${minutes} minutes`} role="status">
          <p>
            {used} of {RESOURCES} owners were asked. {RESOURCES - used} are left. The agent will not go on unless you allow more.
          </p>
          <div className="lgd-actions">
            <Button
              onClick={() => {
                setCap(cap + 10);
                setMinutes(minutes + 5);
                setPhase('running');
              }}
            >
              Allow 10 more actions and 5 minutes
            </Button>
            <Button kind="quiet" onClick={() => setPhase('ended')}>
              End the run
            </Button>
          </div>
        </Note>
      ) : null}
      {phase === 'ended' ? (
        <p role="status">
          The run ended. {used} of {RESOURCES} owners were asked; nothing else was changed.
        </p>
      ) : null}
      <Replay
        onReplay={() => {
          setCap(20);
          setMinutes(15);
          setUsed(0);
          setPhase('setup');
        }}
      />
    </>
  );
}
