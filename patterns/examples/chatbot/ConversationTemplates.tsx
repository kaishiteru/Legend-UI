import { useState } from 'react';
import { Button, Card, ChatInput, ChatMessage, ChatThread, Row, RowList } from '@legend-ui/react';
import { Replay, useStream } from './sim';

interface Template {
  name: string;
  text: string;
}

// Square brackets mark what the person fills in before sending.
const TEMPLATES: Template[] = [
  { name: 'Find an owner', text: 'Who most likely owns [resource], and what is the evidence?' },
  { name: 'Explain a cost', text: 'Why did [resource] cost what it did last month? Break it down.' },
  { name: 'Draft a hand-off', text: 'Draft a short note asking [person] to confirm they own [resource].' },
];

const ANSWER =
  'Most likely Dana Okafor, in Payments. CloudTrail shows she created vol-0a31f2 on 3 March, and its cost-centre tag is payments. ' +
  'This simulation gives the same answer whatever is sent.';

export function ConversationTemplates({ play = false }: { play?: boolean }) {
  const [templates, setTemplates] = useState(TEMPLATES);
  // At rest a template has been picked and is waiting in the box, blanks and all.
  const [draft, setDraft] = useState(play ? '' : TEMPLATES[0].text);
  const [sent, setSent] = useState<string | null>(null);
  const stream = useStream(ANSWER, { play: false });
  const blanks = /\[[^\]]+\]/.test(draft);
  const saved = templates.some((template) => template.text === draft.trim());

  return (
    <>
      <Card>
        {sent ? (
          <ChatThread label="New chat">
            <ChatMessage name="Priya Raman">{sent}</ChatMessage>
            <ChatMessage kind="ai" name="Assistant" pending={stream.running} sources={stream.done ? [{ label: 'CloudTrail, 3 March' }, { label: 'Tags' }] : undefined}>
              {stream.text}
            </ChatMessage>
          </ChatThread>
        ) : (
          <>
            <p className="lgd-strong">Start from a template</p>
            <Card flush>
              <RowList label="Templates">
                {templates.map((template) => (
                  <Row key={template.name} name={template.name} detail={template.text} onPress={() => setDraft(template.text)} />
                ))}
              </RowList>
            </Card>
          </>
        )}
        <ChatInput
          label="Ask about your resources"
          value={draft}
          onChange={setDraft}
          busy={stream.running}
          onStop={stream.stop}
          onSend={(text) => {
            setSent(text);
            setDraft('');
            stream.start();
          }}
          hint={
            blanks
              ? 'Replace the words in [brackets] before you send. Nothing is sent until you press Send.'
              : 'Pick a template, or write your own message.'
          }
          actions={
            sent ? undefined : (
              <Button
                size="sm"
                kind="quiet"
                disabled={!draft.trim() || saved}
                onClick={() => setTemplates([...templates, { name: draft.trim().split(/\s+/).slice(0, 4).join(' '), text: draft.trim() }])}
              >
                {saved ? 'Saved as a template' : 'Save as a template'}
              </Button>
            )
          }
        />
      </Card>
      <Replay
        onReplay={() => {
          setSent(null);
          setDraft('');
          setTemplates(TEMPLATES);
        }}
      />
    </>
  );
}
