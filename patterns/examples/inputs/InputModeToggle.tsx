import { useEffect, useState } from 'react';
import { AgentStatus, Button, Card, ChatInput, Segments } from '@legend-ui/react';
import { useDictation } from './voice';

type Mode = 'type' | 'dictate' | 'talk';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'type', label: 'Type' },
  { value: 'dictate', label: 'Dictate' },
  { value: 'talk', label: 'Talk' },
];

// What each mode does with your voice, and when it sends. This line is always on screen.
const MEANS: Record<Mode, string> = {
  type: 'You type. The microphone is off.',
  dictate: 'You speak, and your words become text in the box. You check them, then press Send.',
  talk: 'You speak, and each sentence is sent when you pause. The answer is read aloud. The microphone stays on until you stop.',
};

const SPOKEN = 'Who owns vol-0a31f2';

export function InputModeToggle() {
  const [mode, setMode] = useState<Mode>('type');
  const [draft, setDraft] = useState('');
  const [said, setSaid] = useState('');
  const voice = useDictation(SPOKEN, 320);

  useEffect(() => {
    if (mode === 'dictate' && (voice.listening || voice.done)) setDraft(voice.text);
    // In Talk, a finished sentence is sent by the pause, not by a button.
    if (mode === 'talk' && voice.done) setSaid(`Sent "${SPOKEN}?" when you paused. A real app now reads the answer aloud.`);
  }, [mode, voice.listening, voice.done, voice.text]);

  function change(next: Mode) {
    voice.reset();
    setDraft('');
    setSaid('');
    setMode(next);
  }

  return (
    <Card>
      <div>
        <Segments label="How you ask" options={MODES} value={mode} onChange={change} />
      </div>
      <p>{MEANS[mode]}</p>
      {mode === 'talk' ? (
        <>
          <AgentStatus
            label="Microphone"
            state={voice.listening ? 'working' : 'idle'}
            stateLabel={voice.listening ? 'Listening' : 'Off'}
            action={
              voice.listening ? (
                <Button size="sm" onClick={voice.stop}>
                  Stop talking
                </Button>
              ) : (
                <Button size="sm" onClick={voice.start}>
                  Start talking
                </Button>
              )
            }
          >
            {voice.listening ? `Heard so far: ${voice.text || '…'}` : 'Nothing is being heard.'}
          </AgentStatus>
          {said ? <p role="status">{said}</p> : null}
        </>
      ) : (
        <ChatInput
          label={mode === 'dictate' ? 'Dictate, then check and send' : 'Ask about your resources'}
          value={draft}
          onChange={setDraft}
          onSend={(text) => {
            setSaid(`Sent "${text}".`);
            setDraft('');
            voice.reset();
          }}
          disabled={voice.listening}
          hint={said || (mode === 'dictate' ? 'A simulation: no microphone is used.' : undefined)}
          actions={
            mode === 'dictate' ? (
              voice.listening ? (
                <Button size="sm" onClick={voice.stop}>
                  Stop listening
                </Button>
              ) : (
                <Button size="sm" kind="quiet" onClick={voice.start}>
                  Dictate
                </Button>
              )
            ) : undefined
          }
        />
      )}
    </Card>
  );
}
