import { useState } from 'react';
import { Button, Card, ChatMessage, ChatThread, Checkbox, TagInput } from '@legend-ui/react';
import { Replay, useStream } from './sim';

const WRONG =
  'Hi Lee, vol-0a31f2 has had no owner for 41 days and costs $412 a month. Can you confirm it is yours, or tell us who should have it? ' +
  'I will email this to lee.tanaka@example.com once you approve it.';
const REPAIRED =
  'Hi Dana, vol-0a31f2 has had no owner for 41 days and costs $412 a month. Can you confirm it is yours, or tell us who should have it? ' +
  'I will post this in #payments once you approve it.';

// What a person would type. Filled in here so the simulation can be played with one press.
const CHANGES = ['Owner is Dana Okafor, not Lee Tanaka', 'Post in #payments, do not email'];

type Phase = 'wrong' | 'repairing' | 'repaired';

export function RepairContract({ play = false }: { play?: boolean }) {
  // At rest the repair form is open: it is the part this pattern adds.
  const [phase, setPhase] = useState<Phase>(play ? 'wrong' : 'repairing');
  const [changes, setChanges] = useState(CHANGES);
  const [keepRest, setKeepRest] = useState(true);
  const [carryOn, setCarryOn] = useState(false);
  const stream = useStream(phase === 'repaired' ? REPAIRED : WRONG, { play });

  return (
    <>
      <Card>
        <ChatThread label="Draft a message about vol-0a31f2">
          <ChatMessage name="Priya Raman" time="09:30">
            Draft a note asking the owner of vol-0a31f2 to confirm it.
          </ChatMessage>
          <ChatMessage
            kind="ai"
            name="Assistant"
            time="09:30"
            pending={stream.running}
            status={phase === 'repaired' ? 'Repaired' : undefined}
            sources={stream.done ? [{ label: 'Resource scan, today' }] : undefined}
            actions={
              phase === 'wrong' && stream.done ? (
                <Button size="sm" onClick={() => setPhase('repairing')}>
                  Fix this answer
                </Button>
              ) : undefined
            }
          >
            {stream.text ? <p>{stream.text}</p> : null}
            {phase === 'repaired' && stream.done ? (
              <p>
                Changed: {changes.join('; ')}.{keepRest ? ' Everything else is as before.' : null}
              </p>
            ) : null}
          </ChatMessage>
        </ChatThread>
        {phase === 'repairing' ? (
          <Card>
            <TagInput
              label="What should change"
              value={changes}
              onChange={setChanges}
              max={5}
              placeholder="Say what it should be"
              hint="One change per tag. Say what is right, not only what is wrong. Filled in for this simulation."
            />
            <div>
              <Checkbox label="Keep everything else the same" checked={keepRest} onChange={(event) => setKeepRest(event.target.checked)} />
            </div>
            <div>
              <Checkbox
                label="Use these changes for the rest of this conversation"
                checked={carryOn}
                onChange={(event) => setCarryOn(event.target.checked)}
              />
            </div>
            <div className="lgd-actions">
              <Button
                kind="primary"
                disabled={changes.length === 0}
                onClick={() => {
                  setPhase('repaired');
                  stream.start();
                }}
              >
                Retry with these changes
              </Button>
              <Button onClick={() => setPhase('wrong')}>Cancel</Button>
            </div>
          </Card>
        ) : null}
      </Card>
      <Replay
        onReplay={() => {
          setPhase('wrong');
          setChanges(CHANGES);
          stream.start();
        }}
      />
    </>
  );
}
