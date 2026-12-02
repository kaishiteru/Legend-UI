import { useState } from 'react';
import { AiLabel, Button, Card, ChatMessage, ChatThread, FileCard, Sheet } from '@legend-ui/react';
import { Replay, useStream } from './sim';

const ANSWER = 'I drafted the Terraform change that tags Dana Okafor as the owner. Nothing is applied: review it, then run it yourself.';

const FILE = `resource "aws_ebs_volume" "vol_0a31f2" {
  tags = {
    Owner       = "dana.okafor"
    Team        = "payments"
    ConfirmedBy = "priya.raman"
  }
}`;

export function ChatArtifacts({ play = false, initialOpen = false }: { play?: boolean; initialOpen?: boolean }) {
  const stream = useStream(ANSWER, { play });
  const [open, setOpen] = useState(initialOpen);

  return (
    <>
      <Card>
        <ChatThread label="Ask about vol-0a31f2">
          <ChatMessage name="Priya Raman" time="09:16">
            Draft the change that records Dana as the owner.
          </ChatMessage>
          <ChatMessage kind="ai" name="Assistant" time="09:16" pending={stream.running}>
            {stream.text ? <p>{stream.text}</p> : null}
            {stream.done ? (
              <FileCard
                name="tag-owner.tf"
                type="Terraform"
                size="7 lines"
                meta="Drafted just now"
                action={
                  <Button size="sm" aria-haspopup="dialog" onClick={() => setOpen(true)}>
                    Open
                  </Button>
                }
              />
            ) : null}
          </ChatMessage>
        </ChatThread>
      </Card>
      <Replay
        onReplay={() => {
          setOpen(false);
          stream.start();
        }}
      />
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="tag-owner.tf"
        footer={
          <>
            <Button onClick={() => navigator.clipboard?.writeText(FILE).catch(() => {})}>Copy</Button>
            <Button kind="quiet" onClick={() => setOpen(false)}>
              Back to the chat
            </Button>
          </>
        }
      >
        <p data-ai="">
          <AiLabel /> Drafted by the assistant. Check it before you run it.
        </p>
        <Card>
          <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            <code>{FILE}</code>
          </pre>
        </Card>
      </Sheet>
    </>
  );
}
