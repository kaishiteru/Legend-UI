import { useState } from 'react';
import { AgentStatus, Button, Card, Segments, TopNav, type AgentState } from '@legend-ui/react';

type Shown = 'idle' | 'working' | 'waiting';

const STATES: ReadonlyArray<{ value: Shown; label: string }> = [
  { value: 'idle', label: 'Idle' },
  { value: 'working', label: 'Working' },
  { value: 'waiting', label: 'Needs you' },
];

const DETAIL: Record<Shown, { state: AgentState; text: string; page: string }> = {
  idle: { state: 'idle', text: 'Not running. Its last run finished at 09:40.', page: 'The chip is quiet. Nothing is being done on your behalf.' },
  working: {
    state: 'working',
    text: 'Asking the owners of unowned resources. 12 of 42 done.',
    page: 'The chip shows the agent is acting, from any page, without covering your work.',
  },
  waiting: {
    state: 'waiting',
    text: 'Waiting for you to approve a message to Dana Okafor.',
    page: 'The chip turns yellow and offers the way to what it needs. It does not interrupt.',
  },
};

export function AmbientPresence() {
  // At rest the agent needs the person, which is the state the chip most has to get across.
  const [shown, setShown] = useState<Shown>('waiting');
  const [reviewed, setReviewed] = useState(false);
  const detail = DETAIL[shown];

  return (
    <>
      <Card>
        <div>
          <Segments
            label="Pretend the agent is"
            options={STATES}
            value={shown}
            onChange={(next) => {
              setShown(next);
              setReviewed(false);
            }}
          />
        </div>
      </Card>
      <Card flush>
        <TopNav
          brand="Terra One"
          brandHref="#/patterns/agents-ambient-presence"
          label="Example app"
          current="#/patterns/agents-ambient-presence"
          links={[
            { label: 'Resources', href: '#/patterns/agents-ambient-presence' },
            { label: 'Cost', href: '#/components/meter' },
          ]}
        />
      </Card>
      {/* Under the header, not inside it: a TopNav folds its actions into the menu on a phone, and the chip must never be hidden. */}
      <div>
        <AgentStatus
          size="sm"
          label="Ops agent"
          state={detail.state}
          action={
            shown === 'waiting' ? (
              <Button size="sm" onClick={() => setReviewed(true)}>
                Review
              </Button>
            ) : undefined
          }
        >
          {detail.text}
        </AgentStatus>
      </div>
      <p>{detail.page}</p>
      {reviewed ? <p role="status">A real app opens the approval here. See the Human in the loop pattern.</p> : null}
    </>
  );
}
