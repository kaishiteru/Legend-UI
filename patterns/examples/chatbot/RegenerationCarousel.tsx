import { useState } from 'react';
import { Button, Card, ChatMessage, ChatThread, Pager } from '@legend-ui/react';
import { Replay, useStream } from './sim';

// Three answers to the same question. A real model writes a new one each time; the simulation has these three.
const ANSWERS = [
  {
    text: 'Ask Lee Tanaka first. db-replica-7 costs the most, $1,180 a month, and Lee created it only 12 days ago, so the answer should be quick.',
    sources: [{ label: 'Resource scan, today' }, { label: 'CloudTrail' }],
  },
  {
    text: 'Start with vol-0a31f2. It has been unattached for 41 days, so it is the safest to act on, and Dana Okafor, who created it, is easy to reach in Payments.',
    sources: [{ label: 'Resource scan, today' }, { label: 'CloudTrail, 3 March' }],
  },
  {
    text: 'Start with fn-resize-thumbs. It has gone 422 days without an owner, longer than the other two together, and its creator has left, so it is the least likely to be claimed.',
    sources: [{ label: 'Resource scan, today' }],
  },
];

export function RegenerationCarousel({ play = false }: { play?: boolean }) {
  // At rest, two answers exist and the second is shown: the state with something to step between.
  const [made, setMade] = useState(play ? 1 : 2);
  const [shown, setShown] = useState(play ? 1 : 2);
  const answer = ANSWERS[shown - 1];
  const stream = useStream(answer.text, { play });
  const writing = stream.running && shown === made;

  function regenerate() {
    setMade(made + 1);
    setShown(made + 1);
    stream.start();
  }

  return (
    <>
      <Card>
        <ChatThread label="Ask about eu-west-1">
          <ChatMessage name="Priya Raman" time="09:24">
            Which unowned resource should I deal with first?
          </ChatMessage>
          <ChatMessage
            kind="ai"
            name="Assistant"
            time="09:24"
            pending={writing}
            sources={writing ? undefined : answer.sources}
            actions={
              <>
                {made > 1 ? <Pager label="Answer" page={shown} count={made} onChange={setShown} disabled={writing} /> : null}
                <Button size="sm" disabled={writing || made >= ANSWERS.length} onClick={regenerate}>
                  Regenerate
                </Button>
              </>
            }
          >
            {/* Only the newest answer is ever mid-stream; older ones are shown whole. */}
            {shown === made ? stream.text : answer.text}
          </ChatMessage>
        </ChatThread>
      </Card>
      <Replay
        onReplay={() => {
          setMade(1);
          setShown(1);
          stream.start();
        }}
      />
    </>
  );
}
