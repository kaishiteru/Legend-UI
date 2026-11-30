import { useState } from 'react';
import { Button, Card, ConfirmSheet, Row, RowList, Section, Toast } from '@legend-ui/react';

type State = 'active' | 'archived' | 'deleted';

export function ConfirmOrUndo({ initialOpen = false }: { initialOpen?: boolean }) {
  const [state, setState] = useState<State>('active');
  const [asking, setAsking] = useState(initialOpen);
  const [toast, setToast] = useState(false);

  return (
    <Section heading="Resource">
      <Card flush>
        <RowList label="Resource">
          <Row
            name="vol-0a31f2"
            detail="EBS volume in eu-west-1"
            meta={state === 'active' ? 'Unattached for 41 days' : state === 'archived' ? 'Archived' : 'Deleted'}
          />
        </RowList>
      </Card>
      {state === 'deleted' ? null : (
        <div className="lgd-actions">
          {/* Reversible: do it, then offer Undo. */}
          <Button
            disabled={state === 'archived'}
            onClick={() => {
              setState('archived');
              setToast(true);
            }}
          >
            Archive
          </Button>
          {/* Can't be taken back: ask first. */}
          <Button kind="destructive" onClick={() => setAsking(true)}>
            Delete
          </Button>
        </div>
      )}

      <Toast open={toast} onDismiss={() => setToast(false)} onUndo={() => setState('active')}>
        vol-0a31f2 archived
      </Toast>

      <ConfirmSheet
        open={asking}
        title="Delete vol-0a31f2?"
        confirmLabel="Delete vol-0a31f2"
        onConfirm={() => {
          setState('deleted');
          setAsking(false);
        }}
        onCancel={() => setAsking(false)}
      >
        The volume and its 3 snapshots are removed for good. This can't be undone.
      </ConfirmSheet>
    </Section>
  );
}
