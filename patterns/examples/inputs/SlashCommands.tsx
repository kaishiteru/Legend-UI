import { useState } from 'react';
import { Card, ChatInput, ChatMessage, ChatThread } from '@legend-ui/react';
import { Replay, useStream } from '../chatbot/sim';

// Each command: what to type after it, and what the simulation answers.
const COMMANDS = [
  { id: 'owner', detail: 'Who most likely owns a resource', takes: 'a resource', answer: 'Most likely Dana Okafor, in Payments. She created it on 3 March.' },
  { id: 'cost', detail: 'What a resource costs a month', takes: 'a resource', answer: '$412 a month, about $560 since it was detached.' },
  { id: 'explain', detail: 'Why a resource is on the unowned list', takes: 'a resource', answer: 'It has no owner tag, and nobody has claimed it in 41 days.' },
  { id: 'draft', detail: 'Draft a note to a person. Sends nothing', takes: 'a person', answer: 'Draft ready. It has not been sent: review it first.' },
];

/** The commands that match what is typed, while the message is still just a slash and a word. */
export function commandsFor(value: string) {
  const typed = /^\/(\w*)$/.exec(value);
  return typed ? COMMANDS.filter((command) => command.id.startsWith(typed[1].toLowerCase())) : [];
}

const commandIn = (value: string) => COMMANDS.find((command) => value.startsWith(`/${command.id} `) || value === `/${command.id}`);

export function SlashCommands({ play = false }: { play?: boolean }) {
  // At rest a slash has just been typed, so the list is on show.
  const [draft, setDraft] = useState(play ? '' : '/');
  const [closed, setClosed] = useState('');
  const [sent, setSent] = useState<{ text: string; answer: string } | null>(null);
  const stream = useStream(sent?.answer ?? '', { play: false });
  const matches = closed === draft ? [] : commandsFor(draft);
  const using = commandIn(draft);
  const unknown = /^\/\w+/.test(draft) && !using && commandsFor(draft).length === 0;

  return (
    <>
      <Card>
        {sent ? (
          <ChatThread label="Ask about your resources">
            <ChatMessage name="Priya Raman">{sent.text}</ChatMessage>
            <ChatMessage kind="ai" name="Assistant" pending={stream.running} sources={stream.done ? [{ label: 'Resource scan, today' }] : undefined}>
              {stream.text}
            </ChatMessage>
          </ChatThread>
        ) : null}
        <ChatInput
          label="Ask, or type / for commands"
          value={draft}
          onChange={setDraft}
          suggestions={matches.map((command) => ({ id: command.id, label: `/${command.id}`, detail: command.detail }))}
          suggestionsLabel="Commands"
          onSuggestionPick={(id) => setDraft(`/${id} `)}
          onSuggestionsDismiss={() => setClosed(draft)}
          busy={stream.running}
          onStop={stream.stop}
          onSend={(text) => {
            setSent({ text, answer: commandIn(text)?.answer ?? 'That is a plain question, not a command. This simulation only answers the four commands.' });
            setDraft('');
            stream.start();
          }}
          hint={
            unknown
              ? `There is no command called ${draft.split(' ')[0]}. Type / on its own to see the four there are.`
              : using
                ? `/${using.id} takes ${using.takes}: type its name, then press Enter.`
                : 'Commands are shortcuts for common questions. Everything they do can also be asked in plain words.'
          }
        />
      </Card>
      <Replay
        onReplay={() => {
          setSent(null);
          setDraft('/');
          setClosed('');
        }}
      />
    </>
  );
}
