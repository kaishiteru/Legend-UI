import { useState } from 'react';
import { Button, Card, ChatMessage, ChatThread, Section, Segments } from '@legend-ui/react';
import { Replay, useStream } from './sim';

const ANSWER = 'Understood. I will write client emails in a formal tone for the rest of this chat.';
const FACT = 'Prefers a formal tone for client emails';

type Scope = 'chat' | 'project' | 'all';

const SCOPES: ReadonlyArray<{ value: Scope; label: string }> = [
  { value: 'chat', label: 'This chat' },
  { value: 'project', label: 'This project' },
  { value: 'all', label: 'All my chats' },
];

// What each choice means, in the words shown under the control.
const MEANING: Record<Scope, string> = {
  chat: 'Used until this chat ends, then forgotten.',
  project: 'Used in every chat in the Terra One project. Nobody else sees it.',
  all: 'Used in every chat you start, in any project.',
};
const SAVED: Record<Scope, string> = {
  chat: 'Kept for this chat only.',
  project: 'Kept for the Terra One project.',
  all: 'Kept for all your chats.',
};

type Phase = 'offered' | 'saved' | 'declined';

export function MemoryScope({ play = false }: { play?: boolean }) {
  const stream = useStream(ANSWER, { play });
  const [phase, setPhase] = useState<Phase>('offered');
  // The narrowest scope is the default: widening it is the person's choice.
  const [scope, setScope] = useState<Scope>('chat');

  return (
    <>
      <Card>
        <ChatThread label="Draft client emails">
          <ChatMessage name="Priya Raman" time="09:34">
            For client emails, always write in a formal tone.
          </ChatMessage>
          <ChatMessage kind="ai" name="Assistant" time="09:34" pending={stream.running}>
            {stream.text}
          </ChatMessage>
        </ChatThread>
        {/* The offer waits for the answer, and nothing is remembered until the person presses Save. */}
        {stream.done && phase === 'offered' ? (
          <Card>
            <Section heading="Remember this?" ai>
              <p className="lgd-strong">{FACT}</p>
              <div>
                <Segments label="Keep it for" options={SCOPES} value={scope} onChange={setScope} />
              </div>
              <p>{MEANING[scope]}</p>
              <div className="lgd-actions">
                <Button onClick={() => setPhase('saved')}>Save to memory</Button>
                <Button kind="quiet" onClick={() => setPhase('declined')}>
                  Don't save
                </Button>
              </div>
            </Section>
          </Card>
        ) : null}
        {stream.done && phase === 'saved' ? (
          <Card>
            <Section heading="Saved to memory" ai>
              <p className="lgd-strong">{FACT}</p>
              <p role="status">{SAVED[scope]} You can change or forget it at any time.</p>
              <div className="lgd-actions">
                <Button onClick={() => setPhase('offered')}>Change</Button>
                <Button kind="quiet" onClick={() => setPhase('declined')}>
                  Forget
                </Button>
              </div>
            </Section>
          </Card>
        ) : null}
        {stream.done && phase === 'declined' ? (
          <Card>
            <p role="status">Not saved. It applies to this chat and is forgotten afterwards.</p>
            <div>
              <Button size="sm" onClick={() => setPhase('offered')}>
                Save it after all
              </Button>
            </div>
          </Card>
        ) : null}
      </Card>
      <Replay
        onReplay={() => {
          setPhase('offered');
          setScope('chat');
          stream.start();
        }}
      />
    </>
  );
}
