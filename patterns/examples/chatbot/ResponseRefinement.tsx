import { useState } from 'react';
import { Button, Card, ChatMessage, ChatThread } from '@legend-ui/react';
import { Replay, useStream } from './sim';

const VERSIONS = {
  first: {
    status: undefined,
    text:
      'Dana Okafor most likely owns vol-0a31f2. She created it on 3 March from the payments Terraform module, and its cost-centre tag points to her team. ' +
      'It has been unattached for 41 days.',
  },
  shorter: { status: 'Shorter', text: 'Dana Okafor (Payments) most likely owns it. She created it on 3 March.' },
  detail: {
    status: 'More detail',
    text:
      'Dana Okafor most likely owns vol-0a31f2. Three clues agree: CloudTrail records d.okafor creating it on 3 March; git blame shows she last edited the payments Terraform module that defines it; ' +
      'and its cost-centre tag is payments, her team. It was detached from db-replica-7 41 days ago and has cost $412 a month since.',
  },
  formal: {
    status: 'More formal',
    text:
      'The available evidence indicates that Dana Okafor of the Payments team is the probable owner of vol-0a31f2. The volume was created under her account on 3 March and has remained unattached for 41 days.',
  },
  again: {
    status: 'Second attempt',
    text:
      'The strongest lead is Dana Okafor in Payments: her account created vol-0a31f2 on 3 March and the cost-centre tag matches her team. Nothing has used the volume for 41 days.',
  },
} as const;

type Version = keyof typeof VERSIONS;

const REFINEMENTS: ReadonlyArray<{ version: Version; label: string }> = [
  { version: 'shorter', label: 'Shorter' },
  { version: 'detail', label: 'More detail' },
  { version: 'formal', label: 'More formal' },
  { version: 'again', label: 'Try again' },
];

const SOURCES = [{ label: 'CloudTrail, 3 March' }, { label: 'Git blame, main.tf' }, { label: 'Tags' }];

export function ResponseRefinement({ play = false }: { play?: boolean }) {
  const [version, setVersion] = useState<Version>('first');
  const stream = useStream(VERSIONS[version].text, { play });

  function show(next: Version) {
    setVersion(next);
    stream.start();
  }

  return (
    <>
      <Card>
        <ChatThread label="Ask about vol-0a31f2">
          <ChatMessage name="Priya Raman" time="09:14">
            Who owns vol-0a31f2?
          </ChatMessage>
          <ChatMessage
            kind="ai"
            name="Assistant"
            time="09:14"
            pending={stream.running}
            status={VERSIONS[version].status}
            sources={stream.done ? SOURCES : undefined}
            actions={REFINEMENTS.map((refinement) => (
              <Button key={refinement.version} size="sm" disabled={stream.running} onClick={() => show(refinement.version)}>
                {refinement.label}
              </Button>
            ))}
          >
            {stream.text}
          </ChatMessage>
        </ChatThread>
      </Card>
      <Replay onReplay={() => show('first')} />
    </>
  );
}
