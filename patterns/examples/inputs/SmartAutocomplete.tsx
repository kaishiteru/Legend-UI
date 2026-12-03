import { useState } from 'react';
import { Card, ChatInput, ChatMessage, ChatThread } from '@legend-ui/react';
import { Replay, useStream } from '../chatbot/sim';

// The real things in this workspace. A completion is always one of these, never a guess at a name.
const KNOWN = [
  { text: 'vol-0a31f2', kind: 'resource' },
  { text: 'db-replica-7', kind: 'resource' },
  { text: 'logs-export-2023', kind: 'resource' },
  { text: 'fn-resize-thumbs', kind: 'resource' },
  { text: 'Dana Okafor', kind: 'person' },
  { text: 'Lee Tanaka', kind: 'person' },
  { text: 'eu-west-1', kind: 'region' },
  { text: 'us-east-1', kind: 'region' },
];

/** The rest of a known name, when the last word typed is the start of exactly one of them. */
export function completionFor(value: string): { rest: string; kind: string } | null {
  const start = /(\S+)$/.exec(value)?.[1] ?? '';
  if (start.length < 2) return null;
  const matches = KNOWN.filter((item) => item.text.toLowerCase().startsWith(start.toLowerCase()) && item.text.length > start.length);
  // Two names that start the same way are not completed: offering one would be a guess.
  return matches.length === 1 ? { rest: matches[0].text.slice(start.length), kind: matches[0].kind } : null;
}

const ANSWER = 'Most likely Dana Okafor, in Payments. This simulation gives the same answer to every question.';

export function SmartAutocomplete({ play = false }: { play?: boolean }) {
  // At rest a name is half-typed, so the completion is on show.
  const [draft, setDraft] = useState(play ? '' : 'Who owns vol');
  const [dismissed, setDismissed] = useState('');
  const [sent, setSent] = useState<string | null>(null);
  const stream = useStream(ANSWER, { play: false });
  const found = dismissed === draft ? null : completionFor(draft);

  return (
    <>
      <Card>
        {sent ? (
          <ChatThread label="Ask about your resources">
            <ChatMessage name="Priya Raman">{sent}</ChatMessage>
            <ChatMessage kind="ai" name="Assistant" pending={stream.running} sources={stream.done ? [{ label: 'CloudTrail' }] : undefined}>
              {stream.text}
            </ChatMessage>
          </ChatThread>
        ) : null}
        <ChatInput
          label="Ask about your resources"
          value={draft}
          onChange={setDraft}
          completion={found?.rest}
          onCompletionDismiss={() => setDismissed(draft)}
          busy={stream.running}
          onStop={stream.stop}
          onSend={(text) => {
            setSent(text);
            setDraft('');
            stream.start();
          }}
          hint={
            found
              ? `Completes to a ${found.kind} in your workspace. Keep typing to ignore it.`
              : 'Start typing a resource, a person or a region, such as "vol", "Dana" or "eu".'
          }
        />
      </Card>
      <Replay
        onReplay={() => {
          setSent(null);
          setDraft('Who owns vol');
          setDismissed('');
        }}
      />
    </>
  );
}
