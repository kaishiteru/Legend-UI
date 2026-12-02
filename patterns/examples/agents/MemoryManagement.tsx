import { useState } from 'react';
import { AiLabel, Button, Card, Field, Toast, Toggle } from '@legend-ui/react';

interface Memory {
  id: string;
  text: string;
  /** The person saved it, or the assistant worked it out and it awaits a yes. */
  origin: 'saved' | 'inferred';
  where: string;
  scope: string;
}

const START: Memory[] = [
  { id: 'tone', text: 'Prefers a formal tone for client emails', origin: 'saved', where: 'You saved this on 3 March', scope: 'This project' },
  { id: 'units', text: 'Wants costs shown per month, not per hour', origin: 'saved', where: 'You saved this on 21 February', scope: 'All my chats' },
  { id: 'team', text: 'Works in the Platform team', origin: 'inferred', where: 'Worked out from a chat on 28 February', scope: 'This project' },
];

export function MemoryManagement() {
  const [memories, setMemories] = useState(START);
  const [on, setOn] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [removed, setRemoved] = useState<{ memory: Memory; index: number } | null>(null);
  const [toast, setToast] = useState(false);

  const kept = memories.filter((memory) => memory.origin === 'saved').length;
  const change = (id: string, patch: Partial<Memory>) => setMemories(memories.map((memory) => (memory.id === id ? { ...memory, ...patch } : memory)));

  function remove(memory: Memory) {
    setRemoved({ memory, index: memories.indexOf(memory) });
    setMemories(memories.filter((item) => item.id !== memory.id));
    setToast(true);
  }

  return (
    <>
      <Card>
        <Toggle label="Remember things between chats" checked={on} onChange={(event) => setOn(event.target.checked)} />
        <p>
          {on
            ? `The assistant uses the ${kept} ${kept === 1 ? 'memory' : 'memories'} you have kept. It can suggest new ones, but only you can save them.`
            : 'Off. The memories below are kept but not used, and nothing new is suggested.'}
        </p>
      </Card>
      {memories.length === 0 ? <p>Nothing is remembered. The assistant starts every chat knowing nothing about you.</p> : null}
      {memories.map((memory) => (
        <Card key={memory.id}>
          {editing === memory.id ? (
            <>
              <Field label="Memory" value={draft} onChange={(event) => setDraft(event.target.value)} autoFocus />
              <div className="lgd-actions">
                <Button
                  disabled={!draft.trim()}
                  onClick={() => {
                    // Once a person has written it, it is theirs, however it started.
                    change(memory.id, { text: draft.trim(), origin: 'saved', where: 'You edited this just now' });
                    setEditing(null);
                  }}
                >
                  Save
                </Button>
                <Button kind="quiet" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className="lgd-strong">{memory.text}</p>
              {memory.origin === 'inferred' ? (
                <p data-ai="">
                  <AiLabel /> {memory.where}. Not used until you keep it.
                </p>
              ) : (
                <p>
                  {memory.where}. Kept for: {memory.scope.toLowerCase()}.
                </p>
              )}
              <div className="lgd-actions">
                {memory.origin === 'inferred' ? (
                  <Button size="sm" onClick={() => change(memory.id, { origin: 'saved', where: 'You kept this just now' })}>
                    Keep
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  onClick={() => {
                    setDraft(memory.text);
                    setEditing(memory.id);
                  }}
                >
                  Edit
                </Button>
                <Button size="sm" kind="quiet" onClick={() => remove(memory)}>
                  Forget
                </Button>
              </div>
            </>
          )}
        </Card>
      ))}
      <Toast
        open={toast}
        onDismiss={() => setToast(false)}
        onUndo={() => {
          if (!removed) return;
          const next = [...memories];
          next.splice(removed.index, 0, removed.memory);
          setMemories(next);
        }}
      >
        Forgotten: {removed?.memory.text}
      </Toast>
    </>
  );
}
