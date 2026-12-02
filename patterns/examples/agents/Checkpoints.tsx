import { useState } from 'react';
import { Button, Card, Field, LeadList, LeadRow, Row, RowList, Toast } from '@legend-ui/react';

interface Checkpoint {
  id: string;
  name: string;
  time: string;
  /** How many resources carried an owner tag when it was saved. */
  tagged: number;
}

const START: Checkpoint[] = [
  { id: 'before', name: 'Before the run', time: '10:02', tagged: 0 },
  { id: 'payments', name: 'After tagging Payments', time: '10:06', tagged: 14 },
  { id: 'checkout', name: 'After tagging Checkout', time: '10:11', tagged: 27 },
];

const TOTAL = 42;
// Messages the agent has already sent. A restore can't unsend them, and says so.
const SENT = 2;

export function Checkpoints() {
  const [checkpoints, setCheckpoints] = useState(START);
  const [tagged, setTagged] = useState(TOTAL);
  const [name, setName] = useState('');
  const [restored, setRestored] = useState<{ to: Checkpoint; from: number } | null>(null);
  const [toast, setToast] = useState(false);

  function restore(to: Checkpoint) {
    setRestored({ to, from: tagged });
    setTagged(to.tagged);
    setToast(true);
  }

  function save() {
    setCheckpoints([...checkpoints, { id: `saved-${checkpoints.length}`, name: name.trim(), time: 'Now', tagged }]);
    setName('');
  }

  return (
    <>
      <Card>
        <p className="lgd-strong">Where things stand</p>
        <Card flush>
          <LeadList>
            <LeadRow lead="Tagged">
              {tagged} of {TOTAL} resources carry an owner tag
            </LeadRow>
            <LeadRow lead="Sent">{SENT} notes to owners. A restore can't unsend them.</LeadRow>
          </LeadList>
        </Card>
        <Field
          label="Name a checkpoint for this state"
          value={name}
          onChange={(event) => setName(event.target.value)}
          hint="Say what was just finished, like the ones below."
        />
        <div>
          <Button disabled={!name.trim()} onClick={save}>
            Save checkpoint
          </Button>
        </div>
      </Card>
      <Card flush>
        <RowList label="Checkpoints">
          {checkpoints.map((checkpoint) => (
            <Row
              key={checkpoint.id}
              name={checkpoint.name}
              detail={`${checkpoint.tagged} of ${TOTAL} tagged`}
              meta={checkpoint.time}
              trailing={
                <Button size="sm" disabled={checkpoint.tagged === tagged} onClick={() => restore(checkpoint)}>
                  {checkpoint.tagged === tagged ? 'You are here' : 'Restore here'}
                </Button>
              }
            />
          ))}
        </RowList>
      </Card>
      {/* Restoring is itself undoable: the state it replaced is kept until the toast goes. */}
      <Toast
        open={toast}
        onDismiss={() => setToast(false)}
        onUndo={() => {
          if (restored) setTagged(restored.from);
        }}
      >
        {restored
          ? `Restored to "${restored.to.name}". ${Math.abs(restored.from - restored.to.tagged)} tags ${restored.from > restored.to.tagged ? 'removed' : 'put back'}.`
          : ''}
      </Toast>
    </>
  );
}
