import { useState } from 'react';
import { Badge, Button, Card, LeadList, LeadRow, Section, Segments, Sheet, TextArea } from '@legend-ui/react';

type Level = 'critical' | 'caution' | 'none';
const LEVELS: ReadonlyArray<{ value: Level; label: string }> = [
  { value: 'critical', label: 'Critical' },
  { value: 'caution', label: 'Caution' },
  { value: 'none', label: 'None' },
];
const label = (level: Level) => LEVELS.find((item) => item.value === level)!.label;

function Severity({ level }: { level: Level }) {
  // A chip only when it needs doing; "None" is plain text.
  return level === 'none' ? <>None</> : <Badge tone={level}>{label(level)}</Badge>;
}

export function SeverityReview({ initialOpen = false }: { initialOpen?: boolean }) {
  const [open, setOpen] = useState(initialOpen);
  const [overrule, setOverrule] = useState<{ level: Level; reason: string } | null>(null);
  const [level, setLevel] = useState<Level>('caution');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  function save() {
    if (!reason.trim()) {
      setError('Write a reason. It is shown in the history next to your name.');
      return;
    }
    setOverrule({ level, reason: reason.trim() });
    setError('');
    setOpen(false);
  }

  return (
    <>
      <Section heading="Severity">
        <Card flush>
          <LeadList>
            <LeadRow lead="Ranked">
              <Severity level="critical" />
            </LeadRow>
            <LeadRow lead="Rule">Public bucket that holds personal data</LeadRow>
            {overrule ? (
              <>
                <LeadRow lead="Overruled">
                  <Severity level={overrule.level} />
                </LeadRow>
                <LeadRow lead="By">You, just now</LeadRow>
                <LeadRow lead="Reason">{overrule.reason}</LeadRow>
              </>
            ) : null}
          </LeadList>
        </Card>
        <div>
          <Button onClick={() => setOpen(true)}>Change severity</Button>
        </div>
      </Section>

      <Section heading="Why this rule applies" ai>
        <Card flush>
          <LeadList>
            <LeadRow lead="Summary">
              The bucket allows public reads, and 14 objects have column names that look like email addresses.
            </LeadRow>
            <LeadRow lead="Bucket policy">Principal "*" may call s3:GetObject</LeadRow>
            <LeadRow lead="Data scan">14 of 200 sampled objects contain an "email" column</LeadRow>
          </LeadList>
        </Card>
      </Section>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Change severity"
        footer={
          <>
            <Button kind="primary" onClick={save}>
              Save severity
            </Button>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
          </>
        }
      >
        <Segments label="New severity" options={LEVELS} value={level} onChange={setLevel} />
        <TextArea
          label="Reason for the change"
          hint="Shown in the history next to your name."
          error={error || undefined}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </Sheet>
    </>
  );
}
