import { useState } from 'react';
import { Card, ChatInput, ChatMessage, ChatThread, Menu, type MenuItem } from '@legend-ui/react';
import { Replay, useStream } from '../chatbot/sim';

type Tool = 'ask' | 'scan' | 'web' | 'draft';

// Each tool says, before anything is sent, what it does and where the question goes.
const TOOLS: Record<Tool, { label: string; detail: string; placeholder: string; hint: string; answer: string; source: string }> = {
  ask: {
    label: 'Ask',
    detail: 'Answers from what Terra One already knows.',
    placeholder: 'Ask about your resources',
    hint: 'Uses the last scan. Nothing leaves Terra One.',
    answer: 'From the last scan: 3 resources in eu-west-1 have no owner. db-replica-7 costs the most, $1,180 a month.',
    source: 'Resource scan, today 09:00',
  },
  scan: {
    label: 'Scan resources',
    detail: 'Runs a new scan first. Takes about a minute.',
    placeholder: 'What should the scan look for?',
    hint: 'Runs a fresh scan of your accounts before answering. Reads only; changes nothing.',
    answer: 'A new scan just finished: still 3 resources with no owner in eu-west-1. Nothing has changed since 09:00.',
    source: 'Resource scan, just now',
  },
  web: {
    label: 'Search the web',
    detail: 'Your question is sent to a search engine.',
    placeholder: 'Search the web',
    hint: 'Your question leaves Terra One and goes to a public search engine. Do not include resource names you want kept private.',
    answer: 'AWS charges for an unattached EBS volume at the same rate as an attached one, until it is deleted.',
    source: 'docs.aws.amazon.com, EBS pricing',
  },
  draft: {
    label: 'Draft a change',
    detail: 'Writes a change for you to review. Applies nothing.',
    placeholder: 'Describe the change to draft',
    hint: 'Writes a draft only. You review it and run it yourself.',
    answer: 'Draft ready: a Terraform change that tags vol-0a31f2 with its owner. It has not been applied.',
    source: 'main.tf',
  },
};

const ITEMS: MenuItem[] = (Object.keys(TOOLS) as Tool[]).map((id) => ({ id, label: TOOLS[id].label, detail: TOOLS[id].detail }));

export function ToolSwitching({ play = false }: { play?: boolean }) {
  const [tool, setTool] = useState<Tool>('ask');
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState<{ text: string; tool: Tool } | null>(play ? null : { text: 'What has no owner in eu-west-1?', tool: 'ask' });
  const stream = useStream(sent ? TOOLS[sent.tool].answer : '', { play: false });
  const now = TOOLS[tool];

  return (
    <>
      <Card>
        {sent ? (
          <ChatThread label="Ask about your resources">
            <ChatMessage name="Priya Raman" status={TOOLS[sent.tool].label}>
              {sent.text}
            </ChatMessage>
            <ChatMessage kind="ai" name="Assistant" pending={stream.running} sources={stream.done ? [{ label: TOOLS[sent.tool].source }] : undefined}>
              {stream.text}
            </ChatMessage>
          </ChatThread>
        ) : null}
        <ChatInput
          label={now.placeholder}
          value={draft}
          onChange={setDraft}
          busy={stream.running}
          onStop={stream.stop}
          onSend={(text) => {
            setSent({ text, tool });
            setDraft('');
            stream.start();
          }}
          hint={now.hint}
          actions={<Menu label="Tool" kind="quiet" items={ITEMS} value={tool} onPick={(id) => setTool(id as Tool)} />}
        />
      </Card>
      <Replay
        onReplay={() => {
          setSent(null);
          setTool('ask');
          setDraft('');
        }}
      />
    </>
  );
}
