import { useState } from 'react';
import { Button, Card, ChatInput, ChatMessage, ChatSuggestions, ChatThread } from '@legend-ui/react';
import { Replay, useStream } from '../chatbot/sim';

// Two sets, so "Show others" has somewhere to go. Each starter is a whole question about what is on screen.
const SETS = [
  ['Which unowned resource costs the most?', 'Who most likely owns vol-0a31f2?', 'What changed since the last scan?'],
  ['Which resources are public?', 'Draft a note asking Dana Okafor to confirm vol-0a31f2.', 'What can be archived safely?'],
];

const ANSWER = 'db-replica-7, at $1,180 a month. This simulation gives the same answer to every question.';

export function PromptStarters() {
  const [set, setSet] = useState(0);
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState<string | null>(null);
  const [said, setSaid] = useState('');
  const stream = useStream(ANSWER, { play: false });

  return (
    <>
      <Card>
        {sent ? (
          <ChatThread label="Ask about eu-west-1">
            <ChatMessage name="Priya Raman">{sent}</ChatMessage>
            <ChatMessage kind="ai" name="Assistant" pending={stream.running} sources={stream.done ? [{ label: 'Resource scan, today' }] : undefined}>
              {stream.text}
            </ChatMessage>
          </ChatThread>
        ) : (
          <>
            <p className="lgd-strong">Ask about the 3 unowned resources in eu-west-1</p>
            <ChatSuggestions
              label="Try one"
              items={SETS[set]}
              onPick={(item) => {
                setDraft(item);
                setSaid(`Put "${item}" in the box. Change it or press Send.`);
              }}
            />
            <div>
              <Button size="sm" kind="quiet" onClick={() => setSet((set + 1) % SETS.length)}>
                Show others
              </Button>
            </div>
          </>
        )}
        <ChatInput
          label="Ask about eu-west-1"
          value={draft}
          onChange={setDraft}
          busy={stream.running}
          onStop={stream.stop}
          onSend={(text) => {
            setSent(text);
            setDraft('');
            setSaid('');
            stream.start();
          }}
          hint={sent ? undefined : 'A starter fills the box. Nothing is sent until you press Send.'}
        />
        <p className="lgd-visually-hidden" role="status">
          {said}
        </p>
      </Card>
      <Replay
        onReplay={() => {
          setSent(null);
          setDraft('');
          setSet(0);
        }}
      />
    </>
  );
}
