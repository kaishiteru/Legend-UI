import { useState } from 'react';
import { Badge, Button, Card, Checkbox, ConfirmSheet, Toast } from '@legend-ui/react';

type Undo = 'easy' | 'hard' | 'never';

interface Action {
  id: string;
  label: string;
  undo: Undo;
  /** How it is undone, or why it can't be. */
  how: string;
}

const ACTIONS: Action[] = [
  { id: 'tag', label: 'Tag vol-0a31f2 "owner: dana.okafor"', undo: 'easy', how: 'Easy to undo: remove the tag.' },
  { id: 'archive', label: 'Archive vol-0a31f2', undo: 'hard', how: 'Hard to undo: restoring takes about an hour and a Platform engineer.' },
  { id: 'snapshot', label: 'Delete its 4 old snapshots', undo: 'never', how: 'Deleted snapshots are gone for good.' },
];

export function ReversibilityMarking({ initialOpen = false }: { initialOpen?: boolean }) {
  // What can't be undone starts unticked: the person adds it on purpose.
  const [picked, setPicked] = useState<string[]>(initialOpen ? ['tag', 'archive', 'snapshot'] : ['tag', 'archive']);
  const [asking, setAsking] = useState(initialOpen);
  const [ran, setRan] = useState<string[] | null>(null);
  const [toast, setToast] = useState(false);
  const chosen = ACTIONS.filter((action) => picked.includes(action.id));
  const final = chosen.some((action) => action.undo === 'never');

  function run() {
    setAsking(false);
    setRan(picked);
    setToast(true);
  }

  return (
    <>
      <Card>
        <p className="lgd-strong">The agent plans 3 actions on vol-0a31f2</p>
        {ACTIONS.map((action) => (
          <div key={action.id}>
            <Checkbox
              label={action.label}
              checked={picked.includes(action.id)}
              disabled={ran !== null}
              onChange={(event) => setPicked(event.target.checked ? [...picked, action.id] : picked.filter((id) => id !== action.id))}
            />
            <p>
              {action.undo === 'never' ? <Badge tone="caution">Can't be undone</Badge> : null} {action.how}
            </p>
          </div>
        ))}
        <p role="status">
          {ran
            ? `Ran ${ran.length} ${ran.length === 1 ? 'action' : 'actions'}.`
            : chosen.length === 0
              ? 'Nothing is chosen. The agent will do nothing.'
              : `${chosen.length} chosen. ${final ? 'One of them can\'t be undone, so you will be asked once more.' : 'All of them can be undone.'}`}
        </p>
        {ran ? null : (
          <div className="lgd-actions">
            {/* What can be undone runs at once, with Undo. What can't is confirmed by name first. */}
            <Button kind="primary" disabled={chosen.length === 0} onClick={final ? () => setAsking(true) : run}>
              Continue with {chosen.length} {chosen.length === 1 ? 'action' : 'actions'}
            </Button>
          </div>
        )}
      </Card>
      <ConfirmSheet open={asking} title="Delete 4 snapshots of vol-0a31f2?" confirmLabel="Delete 4 snapshots" onConfirm={run} onCancel={() => setAsking(false)}>
        The snapshots are removed for good. This can't be undone. The other actions you chose can still be undone afterwards.
      </ConfirmSheet>
      <Toast
        open={toast}
        onDismiss={() => setToast(false)}
        onUndo={ran?.includes('snapshot') ? undefined : () => setRan(null)}
      >
        {ran?.includes('snapshot') ? 'Done. The snapshots can\'t be brought back.' : 'Done'}
      </Toast>
    </>
  );
}
