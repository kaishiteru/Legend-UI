import { useEffect, useRef, useState } from 'react';
import { Button, Card, LeadList, LeadRow, Section, TextArea, Toast } from '@legend-ui/react';

const START =
  'hey dana, that volume vol-0a31f2 is still sitting there doing nothing and its costing us like $412 a month. can you tell us if its yours?? thanks';

// The first sentence: what is selected when the example is shown at rest.
const FIRST = START.indexOf('.') + 1;

type Action = 'professional' | 'shorter' | 'grammar';

const ACTIONS: ReadonlyArray<{ id: Action; label: string }> = [
  { id: 'professional', label: 'Make professional' },
  { id: 'shorter', label: 'Shorter' },
  { id: 'grammar', label: 'Fix grammar' },
];

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** What the assistant would write in place of the selected words. Rules stand in for a model here. */
export function rewrite(text: string, action: Action): string {
  const fixed = sentence(
    text
      .replace(/\bits (costing|yours)\b/g, "it's $1")
      .replace(/\?\?+/g, '?')
      .replace(/\bdana\b/g, 'Dana')
      .replace(/(^|[.?!]\s+)([a-z])/g, (_, lead: string, letter: string) => lead + letter.toUpperCase()),
  );
  if (action === 'grammar') return fixed;
  if (action === 'shorter') {
    return fixed
      .replace(/ is still sitting there doing nothing and it's costing us like /, ' is unused and costs ')
      .replace(/that volume /, '')
      .replace(/ thanks$/i, '')
      .replace(/Can you tell us if it's yours\?/, 'Is it yours?');
  }
  return fixed
    .replace(/^Hey Dana,/i, 'Hello Dana,')
    .replace(/that volume /, 'the volume ')
    .replace(/ is still sitting there doing nothing and it's costing us like /, ' has been unused for 41 days and costs ')
    .replace(/Can you tell us if it's yours\?/, 'Could you confirm whether it is yours?')
    .replace(/ thanks$/i, ' Thank you.');
}

export function MagicEdit({ play = false }: { play?: boolean }) {
  const [text, setText] = useState(START);
  // At rest the opening words are selected and a rewrite is proposed, so the whole pattern is on show.
  const [range, setRange] = useState<[number, number]>(play ? [0, 0] : [0, FIRST]);
  const [proposal, setProposal] = useState<{ action: Action; from: number; to: number; with: string } | null>(
    play ? null : { action: 'professional', from: 0, to: FIRST, with: rewrite(START.slice(0, FIRST), 'professional') },
  );
  const [before, setBefore] = useState<string | null>(null);
  const [toast, setToast] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  // At rest the selection is made for real in the text box, so it is still there when focus arrives.
  useEffect(() => {
    if (!play) box.current?.setSelectionRange(0, FIRST);
  }, [play]);
  const selected = text.slice(range[0], range[1]);
  const words = selected.trim() ? selected.trim().split(/\s+/).length : 0;

  return (
    <>
      <Card>
        <TextArea
          ref={box}
          label="Note to the owner"
          rows={5}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setProposal(null);
          }}
          onSelect={(event) => setRange([event.currentTarget.selectionStart, event.currentTarget.selectionEnd])}
          hint="Select the words to change, with the pointer or with Shift and the arrow keys, then choose what to do with them."
        />
        <p role="status">{words === 0 ? 'Nothing is selected.' : `${words} ${words === 1 ? 'word' : 'words'} selected.`}</p>
        <div className="lgd-actions">
          {ACTIONS.map((action) => (
            <Button
              key={action.id}
              size="sm"
              disabled={words === 0}
              onClick={() => setProposal({ action: action.id, from: range[0], to: range[1], with: rewrite(selected, action.id) })}
            >
              {action.label}
            </Button>
          ))}
        </div>
      </Card>
      {proposal ? (
        <Card>
          <Section heading="Suggested rewrite" ai>
            <Card flush>
              <LeadList>
                <LeadRow lead="Yours">{text.slice(proposal.from, proposal.to)}</LeadRow>
                <LeadRow lead="Suggested">{proposal.with}</LeadRow>
              </LeadList>
            </Card>
            <p>Only the selected words change. The rest of the note is left as you wrote it.</p>
            <div className="lgd-actions">
              <Button
                kind="primary"
                onClick={() => {
                  setBefore(text);
                  setText(text.slice(0, proposal.from) + proposal.with + text.slice(proposal.to));
                  setProposal(null);
                  setRange([0, 0]);
                  setToast(true);
                }}
              >
                Replace my words
              </Button>
              <Button onClick={() => setProposal(null)}>Keep mine</Button>
            </div>
          </Section>
        </Card>
      ) : null}
      <Toast
        open={toast}
        onDismiss={() => setToast(false)}
        onUndo={() => {
          if (before !== null) setText(before);
        }}
      >
        Words replaced
      </Toast>
    </>
  );
}
