import { useState } from 'react';
import { Button, Card, Section, Slider } from '@legend-ui/react';

const MINE = 'hey dana, vol-0a31f2 is doing nothing and costs $412 a month. is it yours?';

const TONES = ['Casual', 'Friendly', 'Neutral', 'Formal', 'Very formal'];
const LENGTHS = ['One line', 'Short', 'Full'];

// The same note at each tone, as its opening, its ask and its close. Length decides how much of it is used.
const VERSIONS: Array<{ open: string; fact: string; ask: string; close: string }> = [
  { open: 'Hey Dana,', fact: 'vol-0a31f2 is just sitting there, costing $412 a month.', ask: 'Is it yours?', close: 'Cheers!' },
  { open: 'Hi Dana,', fact: 'vol-0a31f2 has not been used for 41 days and costs $412 a month.', ask: 'Is it one of yours?', close: 'Thanks for checking.' },
  { open: 'Dana,', fact: 'vol-0a31f2 has been unused for 41 days and costs $412 a month.', ask: 'Can you confirm whether it is yours?', close: 'Thank you.' },
  {
    open: 'Hello Dana,',
    fact: 'the volume vol-0a31f2 has been unattached for 41 days, at a cost of $412 a month.',
    ask: 'Could you confirm whether it belongs to your team?',
    close: 'Thank you for your help.',
  },
  {
    open: 'Dear Dana,',
    fact: 'our records show that the volume vol-0a31f2 has been unattached for 41 days, at a cost of $412 per month.',
    ask: 'We would be grateful if you could confirm whether it belongs to your team.',
    close: 'With thanks in advance.',
  },
];

/** The note at a tone (1 to 5) and a length (1 to 3). The facts are the same in every version. */
export function noteAt(tone: number, length: number): string {
  const version = VERSIONS[tone - 1];
  if (length === 1) return `${version.open} ${version.ask} (vol-0a31f2, $412 a month.)`;
  if (length === 2) return `${version.open} ${version.fact} ${version.ask}`;
  return `${version.open} ${version.fact} CloudTrail shows you created it on 3 March. ${version.ask} ${version.close}`;
}

export function ToneSliders() {
  const [tone, setTone] = useState(4);
  const [length, setLength] = useState(2);
  const [used, setUsed] = useState<string | null>(null);
  const preview = noteAt(tone, length);

  return (
    <>
      <Card>
        <p className="lgd-strong">Your note</p>
        <p>{used ?? MINE}</p>
        {used ? (
          <div>
            <Button size="sm" onClick={() => setUsed(null)}>
              Back to my wording
            </Button>
          </div>
        ) : null}
      </Card>
      <Card>
        <Slider label="Tone" min={1} max={5} value={tone} onChange={setTone} format={(value) => TONES[value - 1]} />
        <Slider label="Length" min={1} max={3} value={length} onChange={setLength} format={(value) => LENGTHS[value - 1]} />
        <Section heading="Preview" ai>
          <p className="lgd-strong">{preview}</p>
          <p>The facts are the same at every setting: the resource, the cost and the question. Only the wording changes.</p>
        </Section>
        <div className="lgd-actions">
          <Button kind="primary" disabled={used === preview} onClick={() => setUsed(preview)}>
            {used === preview ? 'In use' : 'Use this version'}
          </Button>
        </div>
      </Card>
    </>
  );
}
