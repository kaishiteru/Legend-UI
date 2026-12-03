import { useEffect, useState } from 'react';
import { Button, Card, Meter, Note, RunLog, type RunStep } from '@legend-ui/react';
import { Replay } from '../chatbot/sim';

// Five files to read. The third is not what it says it is, so the batch has something to recover from.
const FILES = [
  { name: 'cost-report-january.csv', result: '398 rows read' },
  { name: 'cost-report-february.csv', result: '405 rows read' },
  { name: 'cost-report-q1.csv', result: 'This is a PDF saved with a .csv name. It can’t be read as a table.', fails: true },
  { name: 'cost-report-march.csv', result: '412 rows read' },
  { name: 'cost-report-april.csv', result: '120 rows read. The month is not over.' },
];

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function BatchInput({ play = false }: { play?: boolean }) {
  // At rest the batch has finished, with one file that failed.
  const [at, setAt] = useState(play ? 0 : FILES.length);
  const [running, setRunning] = useState(play);
  // The files that failed and have since been dealt with: skipped by the person, never silently.
  const [skipped, setSkipped] = useState(false);
  const finished = at >= FILES.length;

  useEffect(() => {
    if (!running || finished) return;
    const timer = setTimeout(() => setAt((now) => now + 1), reducedMotion() ? 0 : 900);
    return () => clearTimeout(timer);
  }, [running, finished, at]);

  const steps: RunStep[] = FILES.map((file, index) => ({
    id: file.name,
    label: file.name,
    output: file.result,
    state: index < at ? (file.fails ? (skipped ? 'skipped' : 'failed') : 'done') : index === at && running ? 'now' : 'next',
  }));
  const read = FILES.filter((file, index) => index < at && !file.fails).length;
  const failed = FILES.filter((file, index) => index < at && file.fails);

  return (
    <>
      <Card>
        <p className="lgd-strong">Read 5 cost reports</p>
        <Meter label="Files dealt with" value={at} max={FILES.length} valueText={`${Math.min(at, FILES.length)} of ${FILES.length}`} />
        <RunLog label="Read 5 cost reports" steps={steps} />
        {finished ? null : (
          <div className="lgd-actions">
            {running ? <Button onClick={() => setRunning(false)}>Pause</Button> : <Button onClick={() => setRunning(true)}>{at === 0 ? 'Start reading' : 'Carry on'}</Button>}
          </div>
        )}
      </Card>
      {finished && failed.length > 0 && !skipped ? (
        <Note tone="critical" title={`${failed.length} of ${FILES.length} files could not be read`}>
          <p>
            {read} were read and are ready to use. {failed[0].name} was not: {failed[0].result}
          </p>
          <div className="lgd-actions">
            <Button onClick={() => setSkipped(true)}>Go on with the {read} that were read</Button>
          </div>
        </Note>
      ) : null}
      {finished && (failed.length === 0 || skipped) ? (
        <p role="status">
          {read} of {FILES.length} files are ready to ask about. {skipped ? `${failed[0].name} was left out, and answers will say so.` : ''}
        </p>
      ) : null}
      <Replay
        onReplay={() => {
          setAt(0);
          setSkipped(false);
          setRunning(true);
        }}
      />
    </>
  );
}
