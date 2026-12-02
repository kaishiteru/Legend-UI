import { useLayoutEffect, useRef } from 'react';
import { Card, ChatMessage, ChatThread, RunLog } from '@legend-ui/react';
import { useStream } from '../chatbot/sim';
import { Replay, useRun, type ScriptStep } from './sim';

const SCRIPT: ScriptStep[] = [
  {
    id: 'scan',
    label: 'List the unowned resources',
    tool: 'Resource scan',
    input: 'region = eu-west-1, owner = none',
    output: '3 resources: db-replica-7, vol-0a31f2, fn-resize-thumbs',
  },
  {
    id: 'cost',
    label: 'Look up what each one costs',
    tool: 'Cost report',
    input: 'month = March, resources = 3',
    output: '$1,180 + $412 + $3 = $1,595 a month',
  },
  { id: 'year', label: 'Work out a year', tool: 'Calculator', input: '1,595 × 12', output: '$19,140' },
];

const ANSWER = 'The 3 unowned resources in eu-west-1 cost $1,595 a month, which is $19,140 a year if nothing changes. db-replica-7 is most of it.';

export function ToolUse({ play = false }: { play?: boolean }) {
  const run = useRun(SCRIPT, { play });
  const stream = useStream(ANSWER, { play: false });

  // The answer is written only after the last tool has come back.
  const wasFinished = useRef(run.finished);
  useLayoutEffect(() => {
    if (run.finished && !wasFinished.current) stream.start();
    wasFinished.current = run.finished;
  });

  return (
    <>
      <Card>
        <ChatThread label="Ask about eu-west-1">
          <ChatMessage name="Priya Raman" time="10:02">
            What do the unowned resources in eu-west-1 cost in a year?
          </ChatMessage>
          <ChatMessage
            kind="ai"
            name="Assistant"
            time="10:02"
            pending={!run.finished || stream.running}
            sources={run.finished && stream.done ? [{ label: 'Resource scan, today' }, { label: 'Cost report, March' }] : undefined}
          >
            <RunLog label="Tools used for this answer" steps={run.steps} />
            {run.finished && stream.text ? <p>{stream.text}</p> : null}
          </ChatMessage>
        </ChatThread>
      </Card>
      <Replay onReplay={run.start} />
    </>
  );
}
