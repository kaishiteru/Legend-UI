import { useState } from 'react';
import { Button, Card, LeadList, LeadRow, Note, Section } from '@legend-ui/react';

const failed = [
  { who: 'Dana Okafor', why: 'Slack did not answer in time' },
  { who: 'Lee Tanaka', why: 'Slack did not answer in time' },
  { who: 'Platform team', why: 'The channel #platform-oncall no longer exists' },
];

export function PartialFailure() {
  const [left, setLeft] = useState(failed);

  return (
    <Section heading="Ask suggested owners">
      {left.length > 0 ? (
        <>
          <Note tone="critical" title={`${left.length} of 12 owners were not notified`} role="alert">
            <p>
              {12 - left.length} messages were sent and need no action. The rest are listed below. Trying again
              only sends the ones that failed.
            </p>
            <Button onClick={() => setLeft(left.filter((item) => item.who === 'Platform team'))}>
              Try the {left.length} again
            </Button>
          </Note>
          <Card flush>
            <LeadList>
              {left.map((item) => (
                <LeadRow key={item.who} lead="Not sent">
                  {item.who}: {item.why}
                </LeadRow>
              ))}
            </LeadList>
          </Card>
        </>
      ) : (
        <p>All 12 owners were notified.</p>
      )}
    </Section>
  );
}
