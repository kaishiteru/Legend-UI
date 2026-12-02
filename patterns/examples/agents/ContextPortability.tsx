import { useState } from 'react';
import { AiLabel, Button, Card, Checkbox, LeadList, LeadRow, TextArea } from '@legend-ui/react';

interface Item {
  id: string;
  label: string;
  detail: string;
  /** Whether it is ticked to start with. Private things start unticked. */
  start: boolean;
}

const ITEMS: Item[] = [
  { id: 'messages', label: 'The last 6 messages of this chat', detail: 'From 10:02 today, between you and the assistant.', start: true },
  { id: 'files', label: '2 files', detail: 'tag-owner.tf (7 lines) and cost-report-march.csv (24 KB).', start: true },
  { id: 'evidence', label: '3 evidence links', detail: 'CloudTrail, git blame and the tag scan for vol-0a31f2.', start: true },
  { id: 'memories', label: 'Your saved memories', detail: '4 memories, such as "Prefers a formal tone". These are yours, not the ticket\'s.', start: false },
];

const SUMMARY =
  'vol-0a31f2 has had no owner for 41 days and costs $412 a month. The evidence points to Dana Okafor in Payments. She has been asked to confirm and has not answered yet.';

export function ContextPortability() {
  const [picked, setPicked] = useState(ITEMS.filter((item) => item.start).map((item) => item.id));
  const [summary, setSummary] = useState(SUMMARY);
  const [sent, setSent] = useState(false);
  const count = picked.length + 1;

  return (
    <>
      <Card>
        <p className="lgd-strong">Continue in the ticket tracker</p>
        <Card flush>
          <LeadList>
            <LeadRow lead="Goes to">Tracker, as a new ticket in the Platform project</LeadRow>
            <LeadRow lead="Seen by">Everyone in the Platform team, 14 people</LeadRow>
          </LeadList>
        </Card>
        <div data-ai="">
          <TextArea
            label="Summary, written by the assistant"
            rows={4}
            value={summary}
            disabled={sent}
            onChange={(event) => setSummary(event.target.value)}
            hint={
              <>
                <AiLabel /> Read it and change it before it leaves. It becomes the ticket's description.
              </>
            }
          />
        </div>
        {ITEMS.map((item) => (
          <div key={item.id}>
            <Checkbox
              label={item.label}
              checked={picked.includes(item.id)}
              disabled={sent}
              onChange={(event) => setPicked(event.target.checked ? [...picked, item.id] : picked.filter((id) => id !== item.id))}
            />
            <p>{item.detail}</p>
          </div>
        ))}
        {sent ? null : (
          <div className="lgd-actions">
            <Button kind="primary" disabled={!summary.trim()} onClick={() => setSent(true)}>
              Send {count} {count === 1 ? 'thing' : 'things'} to Tracker
            </Button>
          </div>
        )}
      </Card>
      {sent ? (
        <p role="status">
          Sent the summary and {picked.length} more to Tracker as PLAT-482. Nothing else left this app
          {picked.includes('memories') ? '.' : ', and your saved memories stayed here.'}
        </p>
      ) : null}
      {sent ? (
        <div>
          <Button size="sm" kind="quiet" onClick={() => setSent(false)}>
            Replay simulation
          </Button>
        </div>
      ) : null}
    </>
  );
}
