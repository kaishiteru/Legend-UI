import { useState } from 'react';
import { Badge, Button, Card, Meter, Section, Segments } from '@legend-ui/react';

type View = 'empty' | 'done' | 'filtered';
const VIEWS: ReadonlyArray<{ value: View; label: string }> = [
  { value: 'empty', label: 'Empty' },
  { value: 'done', label: 'Done' },
  { value: 'filtered', label: 'No results' },
];

export function EmptyAndDone() {
  const [view, setView] = useState<View>('done');

  return (
    <Section heading="Needs an owner">
      <div>
        <Segments label="State to show" options={VIEWS} value={view} onChange={setView} />
      </div>
      <Card>
        {view === 'empty' ? (
          <>
            <p className="lgd-strong">No resources scanned yet</p>
            <p>The first scan finishes in about 10 minutes. Resources with no owner will be listed here.</p>
          </>
        ) : null}
        {view === 'done' ? (
          <>
            <div>
              <Badge tone="success">Goal reached</Badge>
            </div>
            <p className="lgd-strong">All 42 resources have an owner</p>
            <Meter label="Resources with an owner" value={42} max={42} valueText="42 of 42" />
          </>
        ) : null}
        {view === 'filtered' ? (
          <>
            <p className="lgd-strong">No resources match your filters</p>
            <div>
              <Button onClick={() => setView('done')}>Clear filters</Button>
            </div>
          </>
        ) : null}
      </Card>
    </Section>
  );
}
