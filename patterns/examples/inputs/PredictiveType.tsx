import { useState } from 'react';
import { Card, ChatInput, ChatMessage, ChatThread, Toggle } from '@legend-ui/react';
import { Replay, useStream } from '../chatbot/sim';

// How questions on this screen usually end. A real product learns these; the simulation has four.
const ENDINGS: Array<[start: string, rest: string]> = [
  ['who owns', ' vol-0a31f2?'],
  ['which resources', ' have had no owner the longest?'],
  ['what does', ' db-replica-7 cost a month?'],
  ['draft a note', ' asking Dana Okafor to confirm vol-0a31f2.'],
];

/** A guess at the rest of the sentence, when what is typed is the start of a common question. */
export function endingFor(value: string): string {
  const typed = value.toLowerCase();
  if (typed.trim().length < 5) return '';
  for (const [start, rest] of ENDINGS) {
    const whole = start + rest.toLowerCase();
    // Offer what is left, whether they have typed part of the opening or gone a little past it.
    if (whole.startsWith(typed) && typed.length < whole.length && typed.length >= Math.min(start.length, 5)) return (start + rest).slice(value.length);
  }
  return '';
}

const ANSWER = 'Most likely Dana Okafor, in Payments. This simulation gives the same answer to every question.';

export function PredictiveType({ play = false }: { play?: boolean }) {
  // At rest a question is half-typed, so the guess is on show.
  const [draft, setDraft] = useState(play ? '' : 'Who owns');
  const [on, setOn] = useState(true);
  const [dismissed, setDismissed] = useState('');
  const [sent, setSent] = useState<string | null>(null);
  const stream = useStream(ANSWER, { play: false });
  const guess = on && dismissed !== draft ? endingFor(draft) : '';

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
          completion={guess || undefined}
          onCompletionDismiss={() => setDismissed(draft)}
          busy={stream.running}
          onStop={stream.stop}
          onSend={(text) => {
            setSent(text);
            setDraft('');
            stream.start();
          }}
          hint={
            guess
              ? 'A guess at the rest of your sentence, from what people usually ask here. Keep typing to ignore it.'
              : on
                ? 'Try "Who owns", "Which resources" or "What does".'
                : 'Suggestions are off. Nothing is offered as you type.'
          }
        />
        <Toggle label="Suggest the rest of my sentence as I type" checked={on} onChange={(event) => setOn(event.target.checked)} />
      </Card>
      <Replay
        onReplay={() => {
          setSent(null);
          setDraft('Who owns');
          setDismissed('');
          setOn(true);
        }}
      />
    </>
  );
}
