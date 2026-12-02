import { useState } from 'react';
import { Button, Card, ChatMessage, ChatThread, Pager, TextArea } from '@legend-ui/react';
import { Replay, useStream } from './sim';

interface Branch {
  question: string;
  answer: string;
}

const FIRST: Branch = {
  question: 'Who owns vol-0a31f2?',
  answer: 'Most likely Dana Okafor, in Payments. She created it on 3 March, and its cost-centre tag is payments.',
};
const SECOND: Branch = {
  question: 'Who owns db-replica-7?',
  answer: 'Most likely Lee Tanaka, in Checkout. Lee created it 12 days ago, and it replicates the checkout database.',
};
const UNSCRIPTED = 'This simulation knows two resources. Ask who owns vol-0a31f2 or db-replica-7 to see a scripted answer on the new branch.';

const answerTo = (question: string) =>
  question.includes('db-replica-7') ? SECOND.answer : question.includes('vol-0a31f2') ? FIRST.answer : UNSCRIPTED;

export function ThreadBranching({ play = false }: { play?: boolean }) {
  // At rest the message has already been edited once, so there are two branches to step between.
  const [branches, setBranches] = useState<Branch[]>(play ? [FIRST] : [FIRST, SECOND]);
  const [shown, setShown] = useState(play ? 1 : 2);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const branch = branches[shown - 1];
  const stream = useStream(branch.answer, { play });
  const newest = shown === branches.length;
  const writing = stream.running && newest;

  function sendEdit() {
    const question = draft.trim();
    if (!question) return;
    setBranches([...branches, { question, answer: answerTo(question) }]);
    setShown(branches.length + 1);
    setEditing(false);
    stream.start();
  }

  return (
    <>
      <Card>
        <ChatThread label="Ask about eu-west-1">
          {editing ? (
            <Card>
              <TextArea
                label="Edit your message"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                autoFocus
                hint="Sending makes a new branch; the earlier version and its answer are kept. Try asking about db-replica-7."
              />
              <div className="lgd-actions">
                <Button kind="primary" disabled={!draft.trim() || draft.trim() === branch.question} onClick={sendEdit}>
                  Send as a new branch
                </Button>
                <Button onClick={() => setEditing(false)}>Cancel</Button>
              </div>
            </Card>
          ) : (
            <ChatMessage
              name="Priya Raman"
              time="09:26"
              status={branches.length > 1 && shown > 1 ? 'Edited' : undefined}
              actions={
                <>
                  {branches.length > 1 ? (
                    <Pager label="Branch" page={shown} count={branches.length} onChange={setShown} disabled={writing} />
                  ) : null}
                  <Button
                    size="sm"
                    kind="quiet"
                    disabled={writing}
                    onClick={() => {
                      setDraft(branch.question);
                      setEditing(true);
                    }}
                  >
                    Edit
                  </Button>
                </>
              }
            >
              {branch.question}
            </ChatMessage>
          )}
          {editing ? null : (
            <ChatMessage kind="ai" name="Assistant" time="09:26" pending={writing} sources={writing ? undefined : [{ label: 'CloudTrail' }, { label: 'Tags' }]}>
              {newest ? stream.text : branch.answer}
            </ChatMessage>
          )}
        </ChatThread>
      </Card>
      <Replay
        onReplay={() => {
          setBranches([FIRST]);
          setShown(1);
          setEditing(false);
          stream.start();
        }}
      />
    </>
  );
}
