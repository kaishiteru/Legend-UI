import { useEffect, useState } from 'react';
import { AgentStatus, Button, Card, Row, RowList } from '@legend-ui/react';
import { Replay } from './sim';

const TOTAL = 42;
const RESOURCES = ['vol-0a31f2', 'db-replica-7', 'logs-export-2023', 'fn-resize-thumbs'];
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

type Phase = 'working' | 'stopped' | 'finished';

export function AutonomousMode({ play = false }: { play?: boolean }) {
  // At rest the agent is shown mid-run. Nothing ticks unless the simulation is playing.
  const [phase, setPhase] = useState<Phase>('working');
  const [done, setDone] = useState(play ? 0 : 12);
  const [ticking, setTicking] = useState(play);

  useEffect(() => {
    if (phase !== 'working' || !ticking) return;
    if (done >= TOTAL) return setPhase('finished');
    const timer = setTimeout(() => setDone((now) => now + 1), reducedMotion() ? 0 : 400);
    return () => clearTimeout(timer);
  }, [phase, ticking, done]);

  return (
    <>
      {/* The bar stays on screen for the whole run, whatever else the person is looking at. */}
      {phase === 'working' ? (
        <AgentStatus
          label="Ops agent"
          state="working"
          stateLabel="Working without asking"
          action={
            <Button size="sm" onClick={() => setPhase('stopped')}>
              Stop
            </Button>
          }
        >
          Asking the suggested owner of each unowned resource. {done} of {TOTAL} done. It will not ask you before each one.
        </AgentStatus>
      ) : phase === 'stopped' ? (
        <AgentStatus
          label="Ops agent"
          state="paused"
          stateLabel="Stopped by you"
          action={
            <Button
              size="sm"
              onClick={() => {
                setTicking(true);
                setPhase('working');
              }}
            >
              Resume
            </Button>
          }
        >
          {done} of {TOTAL} owners were asked. Nothing more will run until you resume it.
        </AgentStatus>
      ) : (
        <AgentStatus label="Ops agent" state="idle" stateLabel="Finished">
          All {TOTAL} owners were asked. The agent is doing nothing now.
        </AgentStatus>
      )}
      <Card flush>
        <RowList label="Unowned resources">
          {RESOURCES.map((name, index) => (
            <Row key={name} name={name} detail={index < Math.min(done, RESOURCES.length) ? 'Owner asked by the agent' : 'Not asked yet'} />
          ))}
        </RowList>
      </Card>
      <Replay
        onReplay={() => {
          setDone(0);
          setTicking(true);
          setPhase('working');
        }}
      />
    </>
  );
}
