import { useState } from 'react';
import { Card, ChatInput, ChatMessage, ChatThread, Tag } from '@legend-ui/react';
import { Replay, useStream } from '../chatbot/sim';

// What can be mentioned. A mention is a reference: the assistant reads the thing, not just its name.
const THINGS = [
  { id: 'vol-0a31f2', detail: 'Resource, EBS volume' },
  { id: 'db-replica-7', detail: 'Resource, RDS instance' },
  { id: 'main.tf', detail: 'File, Terraform module' },
  { id: 'cost-report-march.csv', detail: 'File, 24 KB' },
  { id: 'dana.okafor', detail: 'Person, Payments' },
];

/** What matches the word after the last @, while that word is still being typed. */
export function mentionsFor(value: string) {
  const typed = /(?:^|\s)@([\w.-]*)$/.exec(value);
  return typed ? THINGS.filter((thing) => thing.id.toLowerCase().includes(typed[1].toLowerCase())) : [];
}

/** Every real thing mentioned in a message, each once. */
export const mentionedIn = (value: string) => THINGS.filter((thing) => new RegExp(`(^|\\s)@${thing.id.replace(/[.]/g, '\\.')}(?![\\w.-])`).test(value));

const START = 'Does @main.tf still define @';

export function ContextMentions({ play = false }: { play?: boolean }) {
  // At rest one thing is mentioned and a second @ has just been typed, so both the chip and the list are on show.
  const [draft, setDraft] = useState(play ? '' : START);
  const [closed, setClosed] = useState('');
  const [sent, setSent] = useState<{ text: string; read: string[] } | null>(null);
  const stream = useStream(
    sent && sent.read.length > 0
      ? `I read ${sent.read.join(' and ')}. Yes: main.tf still defines vol-0a31f2, in the payments module.`
      : 'You did not mention anything, so I read only your message. Mention a file or a resource with @ and I will read it.',
    { play: false },
  );
  const matches = closed === draft ? [] : mentionsFor(draft);
  const mentioned = mentionedIn(draft);

  return (
    <>
      <Card>
        {sent ? (
          <ChatThread label="Ask about your resources">
            <ChatMessage name="Priya Raman">{sent.text}</ChatMessage>
            <ChatMessage
              kind="ai"
              name="Assistant"
              pending={stream.running}
              sources={stream.done && sent.read.length > 0 ? sent.read.map((label) => ({ label })) : undefined}
            >
              {stream.text}
            </ChatMessage>
          </ChatThread>
        ) : null}
        <ChatInput
          label="Ask, and type @ to mention a file, a resource or a person"
          value={draft}
          onChange={setDraft}
          suggestions={matches.map((thing) => ({ id: thing.id, label: `@${thing.id}`, detail: thing.detail }))}
          suggestionsLabel="Mention"
          // Swap the half-typed word after the last @ for the whole name.
          onSuggestionPick={(id) => setDraft(draft.replace(/@[\w.-]*$/, `@${id} `))}
          onSuggestionsDismiss={() => setClosed(draft)}
          attachments={mentioned.length > 0 ? mentioned.map((thing) => <Tag key={thing.id}>{thing.id}</Tag>) : undefined}
          busy={stream.running}
          onStop={stream.stop}
          onSend={(text) => {
            setSent({ text, read: mentionedIn(text).map((thing) => thing.id) });
            setDraft('');
            stream.start();
          }}
          hint={
            mentioned.length > 0
              ? `The assistant will read ${mentioned.length === 1 ? 'the 1 thing' : `the ${mentioned.length} things`} you mentioned. Delete a mention from the text to take it out.`
              : 'A mention is more than a name: the assistant reads what you mention.'
          }
        />
      </Card>
      <Replay
        onReplay={() => {
          setSent(null);
          setDraft(START);
          setClosed('');
        }}
      />
    </>
  );
}
