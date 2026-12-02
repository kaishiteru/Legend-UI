import { useState } from 'react';
import { Button, Card, LeadList, LeadRow, RunLog, TextArea } from '@legend-ui/react';
import { Replay, useRun, type ScriptStep } from './sim';

const SCRIPT: ScriptStep[] = [
  { id: 'find', label: 'Find who most likely owns vol-0a31f2', tool: 'CloudTrail', input: 'resource = vol-0a31f2', output: 'Created by d.okafor on 3 March' },
  { id: 'draft', label: 'Draft a note asking her to confirm', output: 'Draft ready, shown below' },
  { id: 'send', label: 'Send the note to Dana Okafor in #payments' },
  { id: 'record', label: 'Record that she was asked', output: 'Added to the history of vol-0a31f2' },
];

const DRAFT =
  'Hi Dana, vol-0a31f2 has had no owner for 41 days and costs $412 a month. CloudTrail shows you created it on 3 March. ' +
  'Is it yours? If not, do you know whose it is?';

export function HumanInTheLoop({ play = false }: { play?: boolean }) {
  // The agent may find and draft by itself. Sending reaches another person and can't be taken back, so it waits.
  const run = useRun(SCRIPT, { play, at: 2, gate: (step) => step.id === 'send' });
  const [note, setNote] = useState(DRAFT);
  const sent = run.steps[2].state === 'done';
  const declined = run.steps[2].state === 'skipped';

  return (
    <>
      <Card>
        <p className="lgd-strong">Claim vol-0a31f2</p>
        <RunLog label="Claim vol-0a31f2" steps={run.steps} />
      </Card>
      {run.waiting ? (
        <Card>
          <p className="lgd-strong">The agent wants to send this. Nothing is sent until you approve.</p>
          <Card flush>
            <LeadList>
              <LeadRow lead="To">Dana Okafor</LeadRow>
              <LeadRow lead="Where">#payments, where everyone in Payments can read it</LeadRow>
            </LeadList>
          </Card>
          <TextArea label="Message" rows={4} value={note} onChange={(event) => setNote(event.target.value)} hint="You can change the wording before it goes." />
          <div className="lgd-actions">
            <Button kind="primary" disabled={!note.trim()} onClick={run.approve}>
              Send to Dana Okafor
            </Button>
            <Button onClick={run.skip}>Don't send</Button>
          </div>
        </Card>
      ) : null}
      {sent ? <p role="status">Sent to Dana Okafor in #payments, as you approved it.</p> : null}
      {declined ? <p role="status">Nothing was sent. The agent went on without that step.</p> : null}
      <Replay
        onReplay={() => {
          setNote(DRAFT);
          run.start();
        }}
      />
    </>
  );
}
