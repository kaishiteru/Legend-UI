import { useState } from 'react';
import { Button, Card, ChatInput, ChatMessage, ChatThread } from '@legend-ui/react';
import { Replay, useStream } from './sim';

const QUESTION = 'Plan how to find owners for the unowned resources in eu-west-1.';
const ANSWER =
  'Here is the plan for the 3 unowned resources in eu-west-1. First, ask Lee Tanaka about db-replica-7: it costs $1,180 a month and Lee created it 12 days ago. ' +
  'Second, ask Dana Okafor about vol-0a31f2: she created it, and it has been unattached for 41 days. ' +
  'Third, fn-resize-thumbs has had no owner for 422 days and its creator has left, so ask the Platform team whether it can be archived.';

export function InterruptResume({ play = false }: { play?: boolean }) {
  // Shown at rest, the answer is already paused part-way, which is the state this pattern is about.
  const stream = useStream(ANSWER, { play, from: 24, interval: 60 });
  const [question, setQuestion] = useState(QUESTION);
  const [draft, setDraft] = useState('');
  const paused = !stream.running && !stream.done;

  return (
    <>
      <Card>
        <ChatThread label="Ask about eu-west-1">
          <ChatMessage name="Priya Raman" time="09:20">
            {question}
          </ChatMessage>
          <ChatMessage
            kind="ai"
            name="Assistant"
            time="09:20"
            pending={stream.running}
            status={paused ? 'Paused' : undefined}
            sources={stream.done ? [{ label: 'Resource scan, today' }, { label: 'CloudTrail' }] : undefined}
            actions={
              paused ? (
                <>
                  <Button size="sm" onClick={stream.resume}>
                    Continue
                  </Button>
                  <Button size="sm" kind="quiet" onClick={stream.start}>
                    Start over
                  </Button>
                </>
              ) : undefined
            }
          >
            {stream.text}
          </ChatMessage>
        </ChatThread>
        <ChatInput
          label="Ask about eu-west-1"
          value={draft}
          onChange={setDraft}
          onSend={(text) => {
            setDraft('');
            setQuestion(text);
            stream.start();
          }}
          busy={stream.running}
          onStop={stream.stop}
          hint={
            paused
              ? 'Paused. Continue picks up at the same word, with the same context.'
              : 'A simulation with one scripted answer. Press Stop to pause it; what is written so far stays.'
          }
        />
      </Card>
      <Replay
        onReplay={() => {
          setQuestion(QUESTION);
          stream.start();
        }}
      />
    </>
  );
}
