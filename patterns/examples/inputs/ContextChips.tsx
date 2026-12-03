import { useState } from 'react';
import { Card, ChatInput, ChatMessage, ChatThread, Menu, Tag, type MenuItem } from '@legend-ui/react';
import { Replay, useStream } from '../chatbot/sim';

// What the assistant could be given to read. Nothing is included until the person adds it.
const SOURCES: Array<MenuItem & { size: string }> = [
  { id: 'resource', label: 'vol-0a31f2', detail: 'The resource itself: type, region, tags.', size: 'small' },
  { id: 'trail', label: 'CloudTrail, last 30 days', detail: 'Who created and changed it.', size: 'large' },
  { id: 'cost', label: 'Cost report, March', detail: 'What it cost each day.', size: 'small' },
  { id: 'terraform', label: 'main.tf', detail: 'The Terraform module that defines it.', size: 'small' },
  { id: 'chats', label: 'My other chats', detail: 'Not available: chats are never shared between conversations.', size: 'small', disabled: true },
];

const START = ['resource', 'trail'];

export function ContextChips({ play = false }: { play?: boolean }) {
  const [picked, setPicked] = useState<string[]>(START);
  const [draft, setDraft] = useState(play ? '' : 'Who created this, and when?');
  const [sent, setSent] = useState<{ text: string; sources: string[] } | null>(null);
  const stream = useStream(
    sent?.sources.includes('trail')
      ? 'd.okafor created it on 3 March, from the payments Terraform module.'
      : 'I can’t tell from what I was given. Add CloudTrail to see who created it.',
    { play: false },
  );
  const labelOf = (id: string) => SOURCES.find((source) => source.id === id)!.label;
  const left = SOURCES.filter((source) => !picked.includes(source.id));

  return (
    <>
      <Card>
        {sent ? (
          <ChatThread label="Ask about vol-0a31f2">
            <ChatMessage name="Priya Raman">{sent.text}</ChatMessage>
            <ChatMessage
              kind="ai"
              name="Assistant"
              pending={stream.running}
              sources={stream.done && sent.sources.length > 0 ? sent.sources.map((id) => ({ label: labelOf(id) })) : undefined}
            >
              {stream.text}
            </ChatMessage>
          </ChatThread>
        ) : null}
        <ChatInput
          label="Ask about vol-0a31f2"
          value={draft}
          onChange={setDraft}
          busy={stream.running}
          onStop={stream.stop}
          onSend={(text) => {
            setSent({ text, sources: picked });
            setDraft('');
            stream.start();
          }}
          hint={
            picked.length === 0
              ? 'The assistant will read nothing but your message.'
              : `The assistant will read ${picked.length} ${picked.length === 1 ? 'source' : 'sources'}, and nothing else.`
          }
          attachments={
            picked.length > 0
              ? picked.map((id) => (
                  <Tag key={id} onRemove={() => setPicked(picked.filter((item) => item !== id))}>
                    {labelOf(id)}
                  </Tag>
                ))
              : undefined
          }
          actions={left.length > 0 ? <Menu label="Add context" kind="quiet" items={left} onPick={(id) => setPicked([...picked, id])} /> : undefined}
        />
      </Card>
      <Replay
        onReplay={() => {
          setSent(null);
          setPicked(START);
          setDraft('Who created this, and when?');
        }}
      />
    </>
  );
}
