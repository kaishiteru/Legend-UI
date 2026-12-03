import { useCallback, useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  ConfirmSheet,
  Field,
  LeadList,
  LeadRow,
  NewPart,
  Note,
  Page,
  PageHead,
  Radio,
  RadioGroup,
  Row,
  RowList,
  Section,
  StatusSheet,
} from '@legend-ui/react';
import './IncidentReview.css';

const resource = 'logs-export-2023';

const severities = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

const suggestion = {
  value: 'high',
  label: 'High',
  reason: 'The export holds customer email addresses, and the bucket was read from outside the company while it was public.',
  confidence: 'Medium',
  why: 'The outside reads are certain. The scan could not tell whether the files with email addresses were among those read.',
  clues: [
    { source: 'Access log', text: '214 reads from 3 addresses outside the company, between 09:14 and 12:14' },
    { source: 'Data scan', text: '2 of 61 exported files hold customer email addresses' },
    { source: 'Runbook', text: 'SEC-12 ranks personal data that was public and read from outside as High' },
  ],
};

const timeline = [
  { time: '09:12', actor: 'Priya Raman', did: 'merged change #4127, which set the bucket policy to let anyone read it.' },
  { time: '09:14', actor: 'Terraform Cloud', did: 'applied the change. The bucket became public.' },
  { time: '11:47', actor: 'Terra One scanner', did: 'found the public bucket and paged the person on call.' },
  { time: '12:03', actor: 'Jonas Weber', did: 'answered the page and traced it to change #4127.' },
  { time: '12:14', actor: 'Jonas Weber', did: 'put the old policy back. Public access ended.' },
];

const policyBefore = `{
  "Effect": "Allow",
  "Principal": "*",
  "Action": "s3:GetObject",
  "Resource": "logs-export-2023/*"
}`;

const policyAfter = `{
  "Effect": "Allow",
  "Principal": "role/logs-export",
  "Action": "s3:GetObject",
  "Resource": "logs-export-2023/*"
}`;

const people = [
  { name: 'Priya Raman', team: 'Data platform', told: 'Told at 12:20 in Slack' },
  { name: 'Tomás Ibarra', team: 'Billing', told: 'Told at 12:41 by email' },
  { name: 'Amara Nwosu', team: 'Customer support', told: null },
];

const ratings = [
  { value: '1', label: '1 star' },
  { value: '2', label: '2 stars' },
  { value: '3', label: '3 stars' },
  { value: '4', label: '4 stars' },
  { value: '5', label: '5 stars' },
];

/** The bucket policy at one point in time, with a button that copies it. */
function PolicyCode({ when, code }: { when: string; code: string }) {
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied('yes');
    } catch {
      setCopied('failed');
    }
  };

  return (
    <Card>
      <NewPart
        as="figure"
        name="code-block"
        job="Read a few lines of code exactly as written, and copy them."
        why="Legend UI has no code block. A bare pre in a Card runs off a 320px screen, so this one wraps its lines and adds a caption."
        className="x-code"
      >
        <figcaption className="x-code__caption">{when}</figcaption>
        <pre className="x-code__pre">
          <code>{code}</code>
        </pre>
        <div className="x-code__actions">
          <Button size="sm" onClick={copy} loadingLabel="Copying">
            Copy the policy {when.toLowerCase()}
          </Button>
        </div>
        <p role="status" className="lgd-visually-hidden">
          {copied === 'yes' ? `Copied the policy ${when.toLowerCase()}.` : null}
        </p>
        {copied === 'failed' ? (
          <p role="alert" className="x-code__caption">
            The policy was not copied. Select the lines and copy them yourself.
          </p>
        ) : null}
      </NewPart>
    </Card>
  );
}

type Point = { x: number; y: number };

/** A box the reviewer signs in with a finger, a mouse or a pen. */
function SignaturePad({
  signed,
  onSigned,
  disabled,
  error,
}: {
  signed: boolean;
  onSigned: (signed: boolean) => void;
  disabled: boolean;
  error?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Point[][]>([]);
  const drawing = useRef(false);
  const labelId = useId();
  const messageId = useId();

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext?.('2d');
    if (!canvas || !context) return;
    const ratio = window.devicePixelRatio || 1;
    const box = canvas.getBoundingClientRect();
    // Setting the size also clears the canvas.
    canvas.width = Math.round(box.width * ratio);
    canvas.height = Math.round(box.height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.lineWidth = 2;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    // The ink takes the canvas's own text colour, which comes from a token in the CSS.
    context.strokeStyle = getComputedStyle(canvas).color;
    for (const stroke of strokes.current) {
      context.beginPath();
      context.moveTo(stroke[0].x, stroke[0].y);
      for (const point of stroke) context.lineTo(point.x, point.y);
      context.stroke();
    }
  }, []);

  useEffect(() => {
    redraw();
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(redraw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [redraw]);

  const pointOf = (event: ReactPointerEvent<HTMLCanvasElement>): Point => {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  const start = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drawing.current = true;
    strokes.current.push([pointOf(event)]);
    redraw();
    if (!signed) onSigned(true);
  };

  const move = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    strokes.current[strokes.current.length - 1]?.push(pointOf(event));
    redraw();
  };

  const stop = () => {
    drawing.current = false;
  };

  const clear = () => {
    strokes.current = [];
    redraw();
    onSigned(false);
  };

  return (
    <NewPart
      name="signature-pad"
      job="Let the reviewer sign the incident review by drawing with a finger, a mouse or a pen."
      why="No Legend component takes freehand drawing. Field only takes typed text."
      className="x-signature"
    >
      <span id={labelId} className="x-signature__label">
        Signature
      </span>
      <canvas
        ref={canvasRef}
        role="img"
        aria-labelledby={labelId}
        aria-describedby={messageId}
        data-invalid={error ? '' : undefined}
        className="x-signature__canvas"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={stop}
        onPointerCancel={stop}
      />
      {error ? (
        <p id={messageId} className="x-signature__error">
          {error}
        </p>
      ) : (
        <p id={messageId} className="x-signature__hint" aria-live="polite">
          {signed ? 'Signature drawn.' : 'Not signed yet. Draw in the box with a finger, a mouse or a pen.'}
        </p>
      )}
      <div className="x-signature__actions">
        <Button size="sm" onClick={clear} disabled={disabled || !signed}>
          Clear the signature
        </Button>
      </div>
    </NewPart>
  );
}

export function IncidentReview() {
  const [severity, setSeverity] = useState('');
  const [rating, setRating] = useState('');
  const [name, setName] = useState('');
  const [drawn, setDrawn] = useState(false);
  const [typedCounts, setTypedCounts] = useState(false);
  const [tried, setTried] = useState(false);
  const [asking, setAsking] = useState(false);
  const [closedAt, setClosedAt] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const closed = closedAt !== null;
  const reviewer = name.trim();
  const severityLabel = severities.find((level) => level.value === severity)?.label;

  const missing = [
    severity ? null : 'a severity',
    rating ? null : 'a rating',
    reviewer ? null : 'your name',
    drawn || typedCounts ? null : 'your signature',
  ].filter((item): item is string => item !== null);

  const requestClose = () => {
    if (closed || asking) return;
    setTried(true);
    if (missing.length === 0) setAsking(true);
  };

  // Ctrl+Enter does what the button does: it asks first, and never closes the incident by itself.
  const shortcut = useRef(requestClose);
  shortcut.current = requestClose;
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      shortcut.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const close = () => {
    setAsking(false);
    setClosedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setDone(true);
  };

  return (
    <Page>
      <PageHead
        eyebrow="Incident review"
        title={resource}
        lede="This storage bucket was public by mistake for three hours, from 09:14 to 12:14 on 30 November."
      />

      <Section heading="Severity">
        <Section heading="Suggested severity" level={3} ai>
          <Card flush>
            <RowList label="Suggested severity">
              <Row name={suggestion.label} detail={suggestion.reason} />
            </RowList>
            <LeadList>
              <LeadRow lead="Confidence">
                {suggestion.confidence}. {suggestion.why}
              </LeadRow>
              {suggestion.clues.map((clue) => (
                <LeadRow key={clue.source} lead={clue.source}>
                  {clue.text}
                </LeadRow>
              ))}
            </LeadList>
          </Card>
        </Section>
        <RadioGroup
          label="Your severity for this incident"
          value={severity}
          onChange={setSeverity}
          disabled={closed}
          hint="The suggestion changes nothing. The severity you choose is the one that is recorded."
          error={tried && !severity ? 'Choose Low, Medium, High or Critical.' : undefined}
        >
          {severities.map((level) => (
            <Radio key={level.value} value={level.value} label={level.label} />
          ))}
        </RadioGroup>
      </Section>

      <Section heading="Timeline">
        <Card flush>
          <LeadList>
            {timeline.map((event) => (
              <LeadRow key={event.time} lead={<time className="lgd-tabular">{event.time}</time>}>
                <strong>{event.actor}</strong> {event.did}
              </LeadRow>
            ))}
          </LeadList>
        </Card>
      </Section>

      <Section heading="Policy change">
        <PolicyCode when="Before" code={policyBefore} />
        <PolicyCode when="After" code={policyAfter} />
      </Section>

      <Section heading="People affected">
        <Card flush>
          <RowList label="People affected">
            {people.map((person) => (
              <Row
                key={person.name}
                leading={<Avatar name={person.name} />}
                name={person.name}
                detail={person.team}
                meta={person.told ?? 'Has not been told yet'}
                trailing={person.told ? undefined : <Badge tone="caution">Not told</Badge>}
              />
            ))}
          </RowList>
        </Card>
      </Section>

      <Section heading="Rating">
        <RadioGroup
          label="How well did we respond?"
          value={rating}
          onChange={setRating}
          disabled={closed}
          hint="1 star is badly. 5 stars is as well as we could have."
          error={tried && !rating ? 'Choose from 1 to 5 stars.' : undefined}
        >
          {ratings.map((stars) => (
            <Radio key={stars.value} value={stars.value} label={stars.label} />
          ))}
        </RadioGroup>
      </Section>

      <Section heading="Sign-off">
        <Field
          label="Your name"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={closed}
          error={tried && !reviewer ? 'Type your name, so the record shows who closed the incident.' : undefined}
        />
        <SignaturePad
          signed={drawn}
          onSigned={setDrawn}
          disabled={closed}
          error={tried && !drawn && !typedCounts ? 'Draw your signature in the box, or tick the option under it.' : undefined}
        />
        <Checkbox
          label="I can't draw here. Use my typed name as my signature."
          checked={typedCounts}
          onChange={(event) => setTypedCounts(event.target.checked)}
          disabled={closed}
        />
        {tried && missing.length > 0 && !closed ? (
          <Note tone="critical" role="alert" title="The incident is not closed yet">
            Still needed: {missing.join(', ')}. Add what is missing, then close the incident.
          </Note>
        ) : null}
        {closed ? (
          <p>
            Closed by {reviewer} at {closedAt}, with severity {severityLabel}. This review can no longer be changed.
          </p>
        ) : (
          <>
            <div className="lgd-actions">
              <Button kind="primary" onClick={requestClose} aria-keyshortcuts="Control+Enter">
                Close the incident
              </Button>
            </div>
            <p>
              Press <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to close
            </p>
          </>
        )}
      </Section>

      <ConfirmSheet
        open={asking}
        kind="primary"
        title={`Close the incident for ${resource}?`}
        confirmLabel="Close the incident"
        onConfirm={close}
        onCancel={() => setAsking(false)}
      >
        The review is recorded with severity {severityLabel}, a rating of {rating} out of 5 stars, and the signature of{' '}
        {reviewer}. After that nobody can change or reopen it. This can't be undone.
      </ConfirmSheet>

      <StatusSheet open={done} onClose={() => setDone(false)} tone="success" title="The incident is closed">
        The review of {resource} is recorded with severity {severityLabel}, signed by {reviewer}. Amara Nwosu has still not
        been told about the incident.
      </StatusSheet>
    </Page>
  );
}
