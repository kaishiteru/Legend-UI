import { useState } from 'react';
import { Card, ChatInput, ChatMessage, ChatSuggestions, ChatThread } from '@legend-ui/react';
import { Replay, useStream } from './sim';

const FIRST = {
  question: 'Summarise the unowned resources in eu-west-1.',
  answer:
    'There are 3. Two cost more than $400 a month: db-replica-7 ($1,180) and vol-0a31f2 ($412). The third, fn-resize-thumbs, costs $3 and has had no owner for 422 days.',
};

// Each chip is a whole question, with the answer the simulation gives.
const FOLLOW_UPS: Record<string, string> = {
  'Who most likely owns db-replica-7?': 'Lee Tanaka, in Checkout. CloudTrail shows Lee created it 12 days ago, and it replicates the checkout database.',
  'Which one should I look at first?': 'db-replica-7. It costs the most, and it is the newest, so its creator is the easiest to ask.',
  'List them by how long they have been unowned.': 'fn-resize-thumbs, 422 days. vol-0a31f2, 41 days. db-replica-7, 12 days.',
};

const UNSCRIPTED = 'This simulation only knows the three suggested questions. Pick one of the chips to see the pattern.';

export function FollowUpChips({ play = false }: { play?: boolean }) {
  const [turns, setTurns] = useState([FIRST]);
  const [draft, setDraft] = useState('');
  const last = turns[turns.length - 1];
  const stream = useStream(last.answer, { play });
  const asked = turns.map((turn) => turn.question);
  const left = Object.keys(FOLLOW_UPS).filter((question) => !asked.includes(question));

  function ask(question: string) {
    setTurns((now) => [...now, { question, answer: FOLLOW_UPS[question] ?? UNSCRIPTED }]);
    stream.start();
  }

  return (
    <>
      <Card>
        <ChatThread label="Ask about eu-west-1">
          {turns.map((turn, index) => {
            const latest = index === turns.length - 1;
            return [
              <ChatMessage key={`question-${index}`} name="Priya Raman">
                {turn.question}
              </ChatMessage>,
              <ChatMessage
                key={`answer-${index}`}
                kind="ai"
                name="Assistant"
                pending={latest && stream.running}
                sources={!latest || stream.done ? [{ label: 'Resource scan, today' }] : undefined}
              >
                {latest ? stream.text : turn.answer}
              </ChatMessage>,
            ];
          })}
        </ChatThread>
        {/* The chips wait until the answer is whole: they follow from it. */}
        {stream.done ? <ChatSuggestions label="Ask next" items={left} onPick={ask} /> : null}
        <ChatInput
          label="Ask about eu-west-1"
          value={draft}
          onChange={setDraft}
          busy={stream.running}
          onStop={stream.stop}
          onSend={(text) => {
            setDraft('');
            ask(text);
          }}
        />
      </Card>
      <Replay
        onReplay={() => {
          setTurns([FIRST]);
          stream.start();
        }}
      />
    </>
  );
}
