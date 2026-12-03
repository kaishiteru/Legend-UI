import { useState } from 'react';
import { AiLabel, Button, Card, Row, RowList, Select, SketchPad, type Stroke } from '@legend-ui/react';

const RESOURCES = ['db-replica-7', 'vol-0a31f2', 'fn-resize-thumbs'];

type Gesture = 'circle' | 'strike';
const MEANS: Record<Gesture, (name: string) => string> = {
  circle: (name) => `Ask the assistant about ${name}`,
  strike: (name) => `Leave ${name} out of this review`,
};

/**
 * Reads one stroke as a gesture over one of the rows behind the pad. A loop that ends near where it began is a
 * circle; a line much wider than it is tall is a strike-through. Anything else is not guessed at.
 */
export function readGesture(stroke: Stroke, rows: number): { gesture: Gesture; row: number } | null {
  // A fast straight stroke can arrive as just its two ends. A loop needs enough points to be a loop.
  if (stroke.length < 2) return null;
  const xs = stroke.map(([x]) => x);
  const ys = stroke.map(([, y]) => y);
  const width = Math.max(...xs) - Math.min(...xs);
  const height = Math.max(...ys) - Math.min(...ys);
  const [startX, startY] = stroke[0];
  const [endX, endY] = stroke[stroke.length - 1];
  const closed = Math.hypot(endX - startX, endY - startY) < Math.max(width, height) * 0.35;
  const row = Math.min(rows - 1, Math.floor(((Math.min(...ys) + Math.max(...ys)) / 2) * rows));
  if (closed && stroke.length >= 6 && width > 0.08 && height > 0.05) return { gesture: 'circle', row };
  if (!closed && width > 0.2 && height < width * 0.25) return { gesture: 'strike', row };
  return null;
}

// A loop round the second of three rows: what is on the pad when the example is shown at rest.
const CIRCLE: Stroke = Array.from({ length: 25 }, (_, step) => {
  const angle = (step / 24) * Math.PI * 2;
  return [0.3 + Math.cos(angle) * 0.22, 0.5 + Math.sin(angle) * 0.13] as const;
});

export function GestureInput({ play = false }: { play?: boolean }) {
  // At rest a circle has been drawn round the second row, and the assistant has read it.
  const [read, setRead] = useState<{ gesture: Gesture; row: number } | 'unclear' | null>(play ? null : { gesture: 'circle', row: 1 });
  const [done, setDone] = useState('');
  const [target, setTarget] = useState(RESOURCES[1]);
  const [pad, setPad] = useState(0);

  function act(text: string) {
    setDone(`${text}. A real app would do that now.`);
    setRead(null);
    setPad(pad + 1);
  }

  return (
    <>
      <Card>
        <SketchPad
          // A new key gives a clean pad after each gesture is used.
          key={pad}
          defaultValue={!play && pad === 0 ? [CIRCLE] : undefined}
          label="Draw on the list"
          hint="Circle a resource to ask about it. Strike through one to leave it out."
          onChange={(strokes) => {
            setDone('');
            setRead(strokes.length === 0 ? null : (readGesture(strokes[strokes.length - 1], RESOURCES.length) ?? 'unclear'));
          }}
          alternative={
            <>
              <Select label="Or choose without drawing" value={target} onChange={(event) => setTarget(event.target.value)}>
                {RESOURCES.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </Select>
              <div className="lgd-actions">
                <Button size="sm" onClick={() => act(MEANS.circle(target))}>
                  Ask about it
                </Button>
                <Button size="sm" onClick={() => act(MEANS.strike(target))}>
                  Leave it out
                </Button>
              </div>
            </>
          }
        >
          <RowList label="Unowned resources">
            {RESOURCES.map((name) => (
              <Row key={name} name={name} detail="No owner" />
            ))}
          </RowList>
        </SketchPad>
      </Card>
      {read === 'unclear' ? <p role="status">That is not a circle or a strike-through, so nothing was read from it. Clear and try again, or choose below.</p> : null}
      {read && read !== 'unclear' ? (
        <Card>
          <p data-ai="">
            <AiLabel /> Read your drawing as a {read.gesture === 'circle' ? 'circle round' : 'line through'} {RESOURCES[read.row]}.
          </p>
          <div className="lgd-actions">
            <Button kind="primary" onClick={() => act(MEANS[read.gesture](RESOURCES[read.row]))}>
              {MEANS[read.gesture](RESOURCES[read.row])}
            </Button>
            <Button
              onClick={() => {
                setRead(null);
                setPad(pad + 1);
              }}
            >
              That is not what I meant
            </Button>
          </div>
        </Card>
      ) : null}
      {done ? <p role="status">{done}</p> : null}
    </>
  );
}
