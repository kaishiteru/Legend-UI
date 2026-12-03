import { useEffect, useState } from 'react';
import { Button, Card, ChatInput, ChatMessage, ChatThread, Meter } from '@legend-ui/react';
import { Replay, useStream } from '../chatbot/sim';
import { useDictation } from './voice';

const SPOKEN = 'Which unowned resources in eu-west-1 cost more than four hundred dollars a month';
const ANSWER = 'Two: db-replica-7 at $1,180 a month and vol-0a31f2 at $412.';

export function VoiceInput({ play = false }: { play?: boolean }) {
  const voice = useDictation(SPOKEN);
  // At rest the sentence has been heard and is waiting in the box, ready to be checked.
  const [draft, setDraft] = useState(play ? '' : SPOKEN);
  const [sent, setSent] = useState<string | null>(null);
  const stream = useStream(ANSWER, { play: false });

  // What is heard goes into the box as it arrives, where it can be corrected like any typed text.
  useEffect(() => {
    if (voice.listening || voice.done) setDraft(voice.text);
  }, [voice.listening, voice.done, voice.text]);

  return (
    <>
      <Card>
        {sent ? (
          <ChatThread label="Ask about your resources">
            <ChatMessage name="Priya Raman" status="Dictated">
              {sent}
            </ChatMessage>
            <ChatMessage kind="ai" name="Assistant" pending={stream.running} sources={stream.done ? [{ label: 'Resource scan, today' }] : undefined}>
              {stream.text}
            </ChatMessage>
          </ChatThread>
        ) : null}
        {voice.listening ? <Meter label="Hearing you" value={voice.level} valueText={voice.level > 60 ? 'Loud and clear' : 'Quiet'} /> : null}
        <p role="status">
          {voice.listening
            ? 'Listening. Press Stop when you have finished.'
            : draft && !sent
              ? 'Stopped listening. Check the words, correct any that are wrong, then send.'
              : 'Not listening.'}
        </p>
        <ChatInput
          label="Ask, or dictate"
          value={draft}
          onChange={setDraft}
          busy={stream.running}
          onStop={stream.stop}
          disabled={voice.listening}
          onSend={(text) => {
            setSent(text);
            setDraft('');
            voice.reset();
            stream.start();
          }}
          hint="A simulation: no microphone is used, and the same sentence is heard each time. Nothing is sent until you press Send."
          actions={
            voice.listening ? (
              <Button size="sm" onClick={voice.stop}>
                Stop listening
              </Button>
            ) : (
              <Button size="sm" kind="quiet" onClick={voice.start}>
                Dictate
              </Button>
            )
          }
        />
      </Card>
      <Replay
        onReplay={() => {
          setSent(null);
          setDraft('');
          voice.reset();
        }}
      />
    </>
  );
}
