import { useState } from 'react';
import { Button, Card, LeadList, LeadRow, Row, RowList, SearchBar, Sheet } from '@legend-ui/react';

interface Listing {
  id: string;
  name: string;
  by: string;
  about: string;
  /** What it would be allowed to do, capability by capability. Shown before anything is installed. */
  needs: Array<{ what: string; level: string }>;
}

const LISTINGS: Listing[] = [
  {
    id: 'cost-review',
    name: 'Cost review agent',
    by: 'Terra One, verified',
    about: 'Finds the resources that cost the most for the least use, and writes a weekly report.',
    needs: [
      { what: 'Read resources and cost reports', level: 'Always' },
      { what: 'Send the report to team leads', level: 'Asks each time' },
      { what: 'Change or delete resources', level: 'Never' },
    ],
  },
  {
    id: 'tag-tidy',
    name: 'Tag tidy agent',
    by: 'Platform team, in your company',
    about: 'Spots tags that are misspelt or missing and proposes fixes.',
    needs: [
      { what: 'Read resources and tags', level: 'Always' },
      { what: 'Change tags', level: 'Asks each time' },
      { what: 'Send messages or delete resources', level: 'Never' },
    ],
  },
  {
    id: 'snapshot-sweeper',
    name: 'Snapshot sweeper',
    by: 'Northwind Labs, not verified',
    about: 'Deletes snapshots older than a set age.',
    needs: [
      { what: 'Read resources', level: 'Always' },
      { what: 'Delete snapshots', level: 'Asks each time. Deleting can\'t be undone.' },
      { what: 'Send messages', level: 'Never' },
    ],
  },
];

export function Marketplace({ initialOpen = false }: { initialOpen?: boolean }) {
  const [query, setQuery] = useState('');
  const [installed, setInstalled] = useState<string[]>(['tag-tidy']);
  const [reviewing, setReviewing] = useState<Listing | null>(initialOpen ? LISTINGS[0] : null);
  const wanted = query.trim().toLowerCase();
  const shown = LISTINGS.filter((listing) => `${listing.name} ${listing.about}`.toLowerCase().includes(wanted));

  return (
    <>
      <SearchBar label="Search agents" value={query} onChange={setQuery} />
      <p role="status">{shown.length === 0 ? `No agent matches "${query.trim()}". Try a word for what you need done.` : `${shown.length} of ${LISTINGS.length} agents.`}</p>
      {shown.length > 0 ? (
        <Card flush>
          <RowList label="Agents">
            {shown.map((listing) => {
              const has = installed.includes(listing.id);
              return (
                <Row
                  key={listing.id}
                  name={listing.name}
                  detail={listing.about}
                  meta={`By ${listing.by}`}
                  trailing={
                    has ? (
                      <Button size="sm" kind="quiet" onClick={() => setInstalled(installed.filter((id) => id !== listing.id))}>
                        Remove <span className="lgd-visually-hidden">{listing.name}</span>
                      </Button>
                    ) : (
                      <Button size="sm" aria-haspopup="dialog" onClick={() => setReviewing(listing)}>
                        Install <span className="lgd-visually-hidden">{listing.name}</span>
                      </Button>
                    )
                  }
                />
              );
            })}
          </RowList>
        </Card>
      ) : null}
      <Sheet
        open={reviewing !== null}
        onClose={() => setReviewing(null)}
        placement="center"
        title={reviewing ? `Install ${reviewing.name}?` : ''}
        footer={
          <>
            <Button
              kind="primary"
              onClick={() => {
                if (reviewing) setInstalled([...installed, reviewing.id]);
                setReviewing(null);
              }}
            >
              Install with these limits
            </Button>
            <Button onClick={() => setReviewing(null)}>Cancel</Button>
          </>
        }
      >
        {reviewing ? (
          <>
            <p>
              By {reviewing.by}. {reviewing.about}
            </p>
            <p className="lgd-strong">What it will be allowed to do</p>
            <Card flush>
              <LeadList>
                {reviewing.needs.map((need) => (
                  <LeadRow key={need.what} lead={need.level.split('.')[0]}>
                    {need.what}
                    {need.level.includes('.') ? `. ${need.level.split('. ')[1]}` : ''}
                  </LeadRow>
                ))}
              </LeadList>
            </Card>
            <p>It is installed switched off. You can tighten these limits afterwards, but it can never widen them itself.</p>
          </>
        ) : null}
      </Sheet>
    </>
  );
}
