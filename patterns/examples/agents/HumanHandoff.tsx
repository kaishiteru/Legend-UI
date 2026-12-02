import { useEffect, useState } from 'react';
import { Button, Card, ChatInput, ChatMessage, ChatThread, LeadList, LeadRow } from '@legend-ui/react';
import { Replay } from './sim';

type Phase = 'assistant' | 'connecting' | 'person';

export function HumanHandoff({ play = false }: { play?: boolean }) {
  // At rest the hand-over has happened, so the whole pattern is on show.
  const [phase, setPhase] = useState<Phase>(play ? 'assistant' : 'person');
  const [draft, setDraft] = useState('');
  const [replies, setReplies] = useState<string[]>([]);

  useEffect(() => {
    if (phase !== 'connecting') return;
    const timer = setTimeout(() => setPhase('person'), 2000);
    return () => clearTimeout(timer);
  }, [phase]);

  return (
    <>
      <Card>
        <ChatThread label="Help with vol-0a31f2">
          <ChatMessage name="Priya Raman" time="11:02">
            vol-0a31f2 was archived by mistake this morning. I need it back today.
          </ChatMessage>
          <ChatMessage
            kind="ai"
            name="Assistant"
            time="11:02"
            sources={[{ label: 'Archive log, today 08:14' }]}
            actions={
              phase === 'assistant' ? (
                <Button size="sm" onClick={() => setPhase('connecting')}>
                  Talk to a person
                </Button>
              ) : undefined
            }
          >
            I can see it was archived at 08:14, and it can be restored for 30 days. I am not allowed to restore volumes myself: a Platform engineer does that. I
            can pass this to the engineer on call, with what we have covered, so you don't have to repeat it.
          </ChatMessage>
          {phase === 'connecting' ? (
            <ChatMessage kind="ai" name="Assistant" status="Handing over">
              Connecting you to Maya Chen, the Platform engineer on call. She usually answers within 5 minutes.
            </ChatMessage>
          ) : null}
          {phase === 'person' ? (
            <ChatMessage kind="colleague" name="Maya Chen" time="11:04" status="Platform on call">
              Hi Priya, Maya here. I have the summary and the archive log, so no need to explain again. Restoring vol-0a31f2 now; it takes about ten minutes.
            </ChatMessage>
          ) : null}
          {replies.map((reply, index) => (
            <ChatMessage key={index} name="Priya Raman" time="Now">
              {reply}
            </ChatMessage>
          ))}
        </ChatThread>
        {phase === 'person' ? <p role="status">You are talking to Maya Chen now. The assistant has stepped back and will not answer.</p> : null}
        <ChatInput
          label={phase === 'person' ? 'Message Maya Chen' : 'Ask the assistant'}
          value={draft}
          onChange={setDraft}
          disabled={phase === 'connecting'}
          onSend={(text) => {
            setDraft('');
            if (phase === 'person') setReplies([...replies, text]);
          }}
        />
      </Card>
      {phase !== 'assistant' ? (
        <Card>
          <p className="lgd-strong">What Maya Chen was sent</p>
          <Card flush>
            <LeadList>
              <LeadRow lead="You asked">Restore vol-0a31f2 today. It was archived by mistake.</LeadRow>
              <LeadRow lead="Found">Archived at 08:14 by the Ops agent. Restorable for 30 days.</LeadRow>
              <LeadRow lead="Not done">Nothing was changed. The assistant may not restore volumes.</LeadRow>
              <LeadRow lead="Also sent">This conversation, 2 messages. Nothing from your other chats.</LeadRow>
            </LeadList>
          </Card>
        </Card>
      ) : null}
      <Replay
        onReplay={() => {
          setReplies([]);
          setPhase('assistant');
        }}
      />
    </>
  );
}
