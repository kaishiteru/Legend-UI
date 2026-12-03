import { useState } from 'react';
import { Card, ChatMessage, ChatThread, Segments } from '@legend-ui/react';
import { Replay, useStream } from '../chatbot/sim';

type Persona = 'newcomer' | 'engineer' | 'finance';

const PERSONAS: ReadonlyArray<{ value: Persona; label: string }> = [
  { value: 'newcomer', label: 'A newcomer' },
  { value: 'engineer', label: 'An engineer' },
  { value: 'finance', label: 'A finance lead' },
];

// One question, three ways of answering it. The facts and the sources do not change.
const ANSWERS: Record<Persona, { means: string; text: string }> = {
  newcomer: {
    means: 'Plain words, no jargon, one idea at a time.',
    text: 'A volume is a disk a server can use. This one, vol-0a31f2, is not plugged into any server, so nothing is using it, but we still pay $412 a month to keep it. Nobody is listed as its owner, which is why it is on this list.',
  },
  engineer: {
    means: 'Exact terms and ids, with what to check next.',
    text: 'vol-0a31f2 is a 500 GB gp3 EBS volume in eu-west-1a, detached from db-replica-7 41 days ago. It has no Owner tag. It bills $412 a month whether or not it is attached.',
  },
  finance: {
    means: 'Cost first, then what a decision would save.',
    text: 'vol-0a31f2 costs $412 a month, $4,944 a year, and has done no work for 41 days. It has no named owner, so nobody has agreed to that spend. Archiving it would stop the cost.',
  },
};

const SOURCES = [{ label: 'Resource scan, today' }, { label: 'Cost report, March' }];

export function PersonaSelector({ play = false }: { play?: boolean }) {
  const [persona, setPersona] = useState<Persona>('newcomer');
  const stream = useStream(ANSWERS[persona].text, { play });

  return (
    <>
      <Card>
        <div>
          <Segments
            label="Explain it to"
            options={PERSONAS}
            value={persona}
            onChange={(next) => {
              setPersona(next);
              stream.start();
            }}
          />
        </div>
        <p>{ANSWERS[persona].means} The facts and the sources stay the same.</p>
      </Card>
      <Card>
        <ChatThread label="Ask about vol-0a31f2">
          <ChatMessage name="Priya Raman">Why is vol-0a31f2 on the unowned list?</ChatMessage>
          <ChatMessage
            kind="ai"
            name="Assistant"
            status={`For ${PERSONAS.find((item) => item.value === persona)!.label.toLowerCase()}`}
            pending={stream.running}
            sources={stream.done ? SOURCES : undefined}
          >
            {stream.text}
          </ChatMessage>
        </ChatThread>
      </Card>
      <Replay
        onReplay={() => {
          setPersona('newcomer');
          stream.start();
        }}
      />
    </>
  );
}
