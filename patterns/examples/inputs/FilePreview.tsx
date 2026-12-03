import { useEffect, useState } from 'react';
import { Button, Card, FileCard, FileUpload, LeadList, LeadRow, Section, formatBytes } from '@legend-ui/react';

interface Chosen {
  name: string;
  size: string;
}

const SAMPLE: Chosen = { name: 'cost-report-march.csv', size: '24 KB' };

type Phase = 'empty' | 'reading' | 'ready' | 'used';

export function FilePreview({ play = false }: { play?: boolean }) {
  // At rest a file has been read and its preview is waiting to be checked.
  const [file, setFile] = useState<Chosen | null>(play ? null : SAMPLE);
  const [phase, setPhase] = useState<Phase>(play ? 'empty' : 'ready');

  useEffect(() => {
    if (phase !== 'reading') return;
    const timer = setTimeout(() => setPhase('ready'), 1200);
    return () => clearTimeout(timer);
  }, [phase]);

  const remove = () => {
    setFile(null);
    setPhase('empty');
  };

  return (
    <>
      {file ? (
        <Card>
          <FileCard
            name={file.name}
            size={file.size}
            meta={phase === 'reading' ? 'Reading it…' : phase === 'used' ? 'Attached to your question' : 'Read. Not sent yet.'}
            action={
              <Button size="sm" onClick={remove}>
                Remove
              </Button>
            }
          />
          {phase === 'reading' ? <p role="status">Reading {file.name} to show you what the assistant will see.</p> : null}
          {phase === 'ready' || phase === 'used' ? (
            <Section heading="What the assistant read" ai>
              <Card flush>
                <LeadList>
                  <LeadRow lead="Holds">412 rows and 6 columns: resource, team, region, type, owner, monthly cost</LeadRow>
                  <LeadRow lead="Covers">1 to 31 March, 3 accounts</LeadRow>
                  <LeadRow lead="Stands out">3 rows have no owner. They add up to $1,595 a month.</LeadRow>
                  <LeadRow lead="Not read">Nothing was skipped. All 412 rows were read.</LeadRow>
                </LeadList>
              </Card>
              <p>This simulation shows the same preview for any file. Check a real one against the file before you rely on it.</p>
            </Section>
          ) : null}
          {phase === 'ready' ? (
            <div className="lgd-actions">
              <Button kind="primary" onClick={() => setPhase('used')}>
                Use this file
              </Button>
              <Button onClick={remove}>Choose another</Button>
            </div>
          ) : null}
          {phase === 'used' ? <p role="status">Attached. It goes with your next question, and nowhere else.</p> : null}
        </Card>
      ) : (
        <FileUpload
          label="A file to ask about"
          accept=".csv,.json,.txt,.pdf"
          maxSize={10 * 1024 * 1024}
          multiple={false}
          buttonLabel="Choose a file"
          onFiles={([picked]) => {
            setFile({ name: picked.name, size: formatBytes(picked.size) });
            setPhase('reading');
          }}
          hint="CSV, JSON, text or PDF, up to 10 MB. You see what was read before anything is sent."
        />
      )}
    </>
  );
}
