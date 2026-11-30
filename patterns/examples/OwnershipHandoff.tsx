import { useState } from 'react';
import { Button, Card, LeadList, LeadRow, Section, Toast } from '@legend-ui/react';

type Answer = 'yes' | 'no' | null;

export function OwnershipHandoff({ initialOpen = false }: { initialOpen?: boolean }) {
  const [answer, setAnswer] = useState<Answer>(initialOpen ? 'yes' : null);
  const [toast, setToast] = useState(initialOpen);

  function reply(next: Exclude<Answer, null>) {
    setAnswer(next);
    setToast(true);
  }

  return (
    <Section heading={answer ? 'Ownership record' : 'Is vol-0a31f2 yours?'}>
      <Card flush>
        <LeadList>
          <LeadRow lead="Asked">Priya Raman asked Dana Okafor, today at 09:14</LeadRow>
          {answer ? (
            <LeadRow lead="Answered">
              Dana Okafor, today at 09:20: {answer === 'yes' ? 'Yes, it is mine' : 'No, not mine'}
            </LeadRow>
          ) : (
            <LeadRow lead="Why you">You created it on 3 March, according to CloudTrail</LeadRow>
          )}
        </LeadList>
      </Card>
      {answer ? null : (
        <div className="lgd-actions">
          <Button kind="primary" onClick={() => reply('yes')}>
            Yes, it's mine
          </Button>
          <Button onClick={() => reply('no')}>No, not mine</Button>
        </div>
      )}
      <Toast
        open={toast}
        onDismiss={() => setToast(false)}
        onUndo={() => setAnswer(null)}
      >
        {answer === 'no' ? 'Answer recorded: not yours' : 'You now own vol-0a31f2'}
      </Toast>
    </Section>
  );
}
