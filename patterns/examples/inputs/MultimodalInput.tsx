import { useRef, useState } from 'react';
import { Button, Card, ChatInput, ChatMessage, ChatThread, FileCard, Tag, formatBytes } from '@legend-ui/react';
import { Replay, useStream } from '../chatbot/sim';

interface Attached {
  name: string;
  size: string;
}

// Two things already attached, so the pattern shows a picture and a file going with one question.
const START: Attached[] = [
  { name: 'bucket-policy.png', size: '184 KB' },
  { name: 'access-log.csv', size: '24 KB' },
];
const QUESTION = 'Is this bucket open to the public, and did anyone outside read it?';
const ANSWER =
  'Yes to both. The policy in the screenshot allows any principal to read. The access log shows 14 reads from 3 addresses outside your company between 09:02 and 12:10.';
const MAX = 4;

export function MultimodalInput() {
  const picker = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<Attached[]>(START);
  const [draft, setDraft] = useState(QUESTION);
  const [sent, setSent] = useState<{ text: string; files: Attached[] } | null>(null);
  const [refused, setRefused] = useState('');
  const stream = useStream(ANSWER, { play: false });

  function add(picked: File[]) {
    const room = MAX - files.length;
    setRefused(picked.length > room ? `Only ${MAX} files can go with one message. ${picked.length - room} were left out.` : '');
    setFiles([...files, ...picked.slice(0, room).map((file) => ({ name: file.name, size: formatBytes(file.size) }))]);
  }

  return (
    <>
      <Card>
        {sent ? (
          <ChatThread label="Ask about logs-export-2023">
            <ChatMessage name="Priya Raman">
              <p>{sent.text}</p>
              {sent.files.map((file) => (
                <FileCard key={file.name} name={file.name} size={file.size} />
              ))}
            </ChatMessage>
            {/* Each thing that was attached is named as a source, so it is clear the answer read it. */}
            <ChatMessage kind="ai" name="Assistant" pending={stream.running} sources={stream.done ? sent.files.map((file) => ({ label: file.name })) : undefined}>
              {stream.text}
            </ChatMessage>
          </ChatThread>
        ) : null}
        <ChatInput
          label="Ask about logs-export-2023"
          value={draft}
          onChange={setDraft}
          busy={stream.running}
          onStop={stream.stop}
          onSend={(text) => {
            setSent({ text, files });
            setDraft('');
            setFiles([]);
            stream.start();
          }}
          hint={
            refused ||
            (files.length > 0
              ? `${files.length} ${files.length === 1 ? 'file goes' : 'files go'} with this message. The assistant reads all of each one.`
              : 'Attach a screenshot or a file to ask about it.')
          }
          attachments={
            files.length > 0
              ? files.map((file) => (
                  <Tag key={file.name} onRemove={() => setFiles(files.filter((item) => item.name !== file.name))}>
                    {`${file.name}, ${file.size}`}
                  </Tag>
                ))
              : undefined
          }
          actions={
            <Button size="sm" kind="quiet" disabled={files.length >= MAX} onClick={() => picker.current?.click()}>
              Attach
            </Button>
          }
        />
        <input
          ref={picker}
          type="file"
          hidden
          multiple
          accept="image/*,.csv,.json,.txt,.pdf"
          onChange={(event) => {
            add([...(event.target.files ?? [])]);
            event.target.value = '';
          }}
        />
      </Card>
      <Replay
        onReplay={() => {
          setSent(null);
          setFiles(START);
          setDraft(QUESTION);
          setRefused('');
        }}
      />
    </>
  );
}
