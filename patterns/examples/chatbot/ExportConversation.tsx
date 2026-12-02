import { useState } from 'react';
import { Button, Card, Checkbox, FileCard, Radio, RadioGroup, formatBytes } from '@legend-ui/react';
import { CHATS, type SavedChat } from './chats';

type Format = 'md' | 'json' | 'pdf';

const chat = CHATS[0];
const fileName = (format: Format) => `who-owns-vol-0a31f2.${format}`;

function asMarkdown(source: SavedChat, withSources: boolean): string {
  const lines = [`# ${source.title}`, '', `${source.date} · ${source.messages.length} messages`, ''];
  for (const message of source.messages) {
    // Who wrote each message is kept, and AI messages stay marked as AI outside the app.
    lines.push(`**${message.from}${message.ai ? ' (AI)' : ''}, ${message.time}**`, '', message.text, '');
    if (withSources && message.sources) lines.push(`Sources: ${message.sources.join('; ')}`, '');
  }
  return lines.join('\n');
}

function asJson(source: SavedChat, withSources: boolean): string {
  const messages = source.messages.map(({ from, ai, time, text, sources }) => ({
    from,
    ai: Boolean(ai),
    time,
    text,
    ...(withSources && sources ? { sources } : {}),
  }));
  return JSON.stringify({ title: source.title, date: source.date, messages }, null, 2);
}

/** Builds the file. The simulation writes Markdown and JSON for real; it has no PDF writer. */
export function buildExport(format: Format, withSources: boolean): string | null {
  if (format === 'md') return asMarkdown(chat, withSources);
  if (format === 'json') return asJson(chat, withSources);
  return null;
}

function download(name: string, text: string, type: string) {
  if (typeof URL.createObjectURL !== 'function') return;
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export function ExportConversation({ play = false }: { play?: boolean }) {
  const [format, setFormat] = useState<Format>('md');
  const [withSources, setWithSources] = useState(true);
  // At rest one export has been made, so the result is on show.
  const [made, setMade] = useState<{ name: string; size: string } | 'no-pdf' | null>(
    play ? null : { name: fileName('md'), size: formatBytes(asMarkdown(chat, true).length) },
  );

  function run() {
    const text = buildExport(format, withSources);
    if (text === null) {
      setMade('no-pdf');
      return;
    }
    download(fileName(format), text, format === 'md' ? 'text/markdown' : 'application/json');
    setMade({ name: fileName(format), size: formatBytes(new Blob([text]).size) });
  }

  return (
    <>
      <Card>
        <p className="lgd-strong">{chat.title}</p>
        <p>
          {chat.messages.length} messages, {chat.date}
        </p>
        <RadioGroup
          label="Format"
          value={format}
          onChange={(next) => {
            setFormat(next as Format);
            setMade(null);
          }}
          hint="Every format names who wrote each message and marks the AI's."
        >
          <Radio value="md" label="Markdown, to paste into a ticket or a doc" />
          <Radio value="json" label="JSON, for scripts and other tools" />
          <Radio value="pdf" label="PDF, to send or print" />
        </RadioGroup>
        <div>
          <Checkbox
            label="Include each answer's sources"
            checked={withSources}
            onChange={(event) => {
              setWithSources(event.target.checked);
              setMade(null);
            }}
          />
        </div>
        <div className="lgd-actions">
          <Button kind="primary" onClick={run}>
            Export this chat
          </Button>
        </div>
      </Card>
      {made === 'no-pdf' ? <p role="status">This simulation has no PDF writer. Choose Markdown or JSON to get a real file.</p> : null}
      {made && made !== 'no-pdf' ? (
        <>
          <p role="status">Exported. The file is in your downloads.</p>
          <FileCard name={made.name} size={made.size} meta={withSources ? 'With sources' : 'Without sources'} />
        </>
      ) : null}
    </>
  );
}
