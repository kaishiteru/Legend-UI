import { useState } from 'react';
import { Card, ChatInput, ChatMessage, ChatThread } from '@legend-ui/react';
import { Replay, useStream } from './sim';

const QUESTION = 'Why is vol-0a31f2 on the unowned list?';
const ANSWER =
  'It has no owner tag, and nobody has claimed it. CloudTrail shows d.okafor created it on 3 March from the payments Terraform module. ' +
  'It has been unattached for 41 days, so nothing reads from it now.';
const SOURCES = [{ label: 'CloudTrail, 3 March' }, { label: 'Tag scan, today' }];

export function Streaming({ play = false }: { play?: boolean }) {
  const stream = useStream(ANSWER, { play });
  const [question, setQuestion] = useState(QUESTION);
  const [stopped, setStopped] = useState(false);
  const [draft, setDraft] = useState('');

  function ask(text: string) {
    setQuestion(text);
    setStopped(false);
    stream.start();
  }

  return (
    <>
      <Card>
        <ChatThread label="Ask about vol-0a31f2">
          <ChatMessage name="Priya Raman" time="09:14">
            {question}
          </ChatMessage>
          <ChatMessage
            kind="ai"
            name="Assistant"
            time="09:14"
            pending={stream.running}
            status={stopped && !stream.done ? 'Stopped' : undefined}
            sources={stream.done ? SOURCES : undefined}
          >
            {stream.text}
          </ChatMessage>
        </ChatThread>
        <ChatInput
          label="Ask about vol-0a31f2"
          value={draft}
          onChange={setDraft}
          onSend={(text) => {
            setDraft('');
            ask(text);
          }}
          busy={stream.running}
          onStop={() => {
            stream.stop();
            setStopped(true);
          }}
          hint="A simulation: every question gets the same scripted answer. Press Stop while it is being written."
        />
      </Card>
      <Replay onReplay={() => ask(QUESTION)} />
    </>
  );
}
