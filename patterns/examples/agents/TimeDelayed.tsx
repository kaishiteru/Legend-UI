import { useEffect, useState } from 'react';
import { Button, Card, LeadList, LeadRow, Meter, Note } from '@legend-ui/react';
import { Replay } from './sim';

const DELAY = 10;

type Phase = 'ready' | 'pending' | 'sent' | 'cancelled';

export function TimeDelayed({ play = false }: { play?: boolean }) {
  // On its page the countdown starts when Send is pressed. At rest it is shown part-way, held still.
  const [phase, setPhase] = useState<Phase>(play ? 'ready' : 'pending');
  const [left, setLeft] = useState(play ? DELAY : 6);
  const [ticking, setTicking] = useState(false);

  useEffect(() => {
    if (phase !== 'pending' || !ticking) return;
    if (left <= 0) return setPhase('sent');
    const timer = setTimeout(() => setLeft((now) => now - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, ticking, left]);

  function send() {
    setLeft(DELAY);
    setTicking(true);
    setPhase('pending');
  }

  return (
    <>
      <Card>
        <p className="lgd-strong">Send the owner note for vol-0a31f2</p>
        <Card flush>
          <LeadList>
            <LeadRow lead="To">Dana Okafor, in #payments</LeadRow>
            <LeadRow lead="Message">vol-0a31f2 has had no owner for 41 days. Is it yours?</LeadRow>
          </LeadList>
        </Card>
        {phase === 'ready' || phase === 'cancelled' ? (
          <div className="lgd-actions">
            <Button kind="primary" onClick={send}>
              Send to Dana Okafor
            </Button>
          </div>
        ) : null}
      </Card>
      {phase === 'pending' ? (
        <Note title={`Sending in ${DELAY} seconds unless you cancel`} role="status">
          <Meter label="Time left to cancel" value={left} max={DELAY} valueText={`${left} s`} />
          <div className="lgd-actions">
            <Button
              onClick={() => {
                setTicking(false);
                setPhase('cancelled');
              }}
            >
              Cancel sending
            </Button>
            <Button kind="quiet" onClick={() => setPhase('sent')}>
              Send now
            </Button>
          </div>
        </Note>
      ) : null}
      {phase === 'sent' ? <p role="status">Sent to Dana Okafor in #payments. It can't be taken back now.</p> : null}
      {phase === 'cancelled' ? <p role="status">Cancelled. Nothing was sent.</p> : null}
      <Replay
        onReplay={() => {
          setTicking(false);
          setPhase('ready');
        }}
      />
    </>
  );
}
