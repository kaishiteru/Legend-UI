import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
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
  Page,
  PageHead,
  Radio,
  RadioGroup,
  Row,
  RowList,
  Section,
} from '@legend-ui/react';
import './IncidentReview.css';

/* Made-up data for the review. */

const RESOURCE = 'logs-export-2023';

const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'] as const;

const SUGGESTION = {
  severity: 'High',
  reason:
    'The bucket held exported logs with personal data for three people, and addresses outside the company read from it while it was public. Nothing with write access was exposed, so it stops short of Critical.',
  sources: [
    'S3 access log: 212 requests from 9 outside addresses between 09:14 and 12:14',
    'Data scan: email addresses and session tokens for 3 people in 41 log files',
  ],
  confidence: 'Medium. The access log is missing 20 minutes, from 10:05 to 10:25.',
};

const EVENTS = [
  { time: '09:12', actor: 'Marcus Lindqvist', action: 'merged pull request #4127, which replaced the bucket policy.' },
  { time: '09:14', actor: 'terraform-ci (pipeline)', action: 'applied the new policy. The bucket became public.' },
  { time: '11:52', actor: 'Terra One scanner', action: 'found the bucket was public and paged its owner, Priya Raman.' },
  { time: '12:14', actor: 'Priya Raman', action: 'put the old policy back. The bucket was private again.' },
  { time: '12:20', actor: 'Terra One scanner', action: 'checked again and found no public access.' },
];

const POLICY_BEFORE = `{
  "Effect": "Allow",
  "Principal": { "AWS": "arn:aws:iam::481516234200:role/log-reader" },
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::logs-export-2023/*"
}`;

const POLICY_AFTER = `{
  "Effect": "Allow",
  "Principal": "*",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::logs-export-2023/*"
}`;

/* The line that differs between the two policies, counted from 0. */
const CHANGED_LINE = 2;

const PEOPLE = [
  { name: 'Amara Nwosu', team: 'Payments', told: true, note: 'Told by email at 12:40' },
  { name: 'Tomás Herrera', team: 'Data Platform', told: true, note: 'Told on Slack at 12:42' },
  { name: 'Ingrid Solberg', team: 'Customer Support', told: false, note: 'The email at 12:41 bounced. Try her manager.' },
];

/* Parts the library does not have. Each is wrapped in NewPart so it can be found. */

function PolicyBlock({
  label,
  copyLabel,
  code,
  onCopied,
}: {
  label: string;
  copyLabel: string;
  code: string;
  onCopied: (ok: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      onCopied(true);
    } catch {
      onCopied(false);
    }
  }

  return (
    <div className="x-code__block">
      <div className="x-code__head">
        <span className="x-code__label">{label}</span>
        <Button size="sm" onClick={copy}>
          {copied ? 'Copied' : copyLabel}
        </Button>
      </div>
      {/* Long lines scroll sideways, so the block is focusable for keyboard scrolling. */}
      <pre className="x-code__pre" tabIndex={0} role="region" aria-label={`Bucket policy, ${label.toLowerCase()}`}>
        <code>
          {code.split('\n').map((line, index) => (
            <span key={index} className={index === CHANGED_LINE ? 'x-code__line x-code__line--changed' : 'x-code__line'}>
              {index === CHANGED_LINE ? <span className="lgd-visually-hidden">Changed line: </span> : null}
              {line}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

function PolicyChange() {
  const [status, setStatus] = useState('');
  return (
    <NewPart
      as="figure"
      name="code-compare"
      job="Read a policy before and after a change, and copy either version"
      why="No component shows a block of code or copies text"
      className="x-code"
    >
      <PolicyBlock
        label="Before 09:14"
        copyLabel="Copy before"
        code={POLICY_BEFORE}
        onCopied={(ok) => setStatus(ok ? 'Copied the policy from before 09:14.' : 'Could not copy. Select the text and copy it by hand.')}
      />
      <PolicyBlock
        label="After 09:14 (public)"
        copyLabel="Copy after"
        code={POLICY_AFTER}
        onCopied={(ok) => setStatus(ok ? 'Copied the policy from after 09:14.' : 'Could not copy. Select the text and copy it by hand.')}
      />
      <figcaption className="x-code__caption">
        The marked line is the one that changed. At 12:14 the policy went back to the first version.
      </figcaption>
      <p role="status" className="x-code__status">
        {status}
      </p>
    </NewPart>
  );
}

function StarRating({ value, onChange, disabled }: { value: number; onChange: (value: number) => void; disabled: boolean }) {
  return (
    <NewPart
      name="star-rating"
      job="Rate something from one to five stars"
      why="No component takes a star rating; Slider shows no stars"
      base="RadioGroup"
      className="x-stars"
    >
      <fieldset className="x-stars__set" disabled={disabled}>
        <legend className="lgd-visually-hidden">Rating, one to five stars</legend>
        {[1, 2, 3, 4, 5].map((star) => (
          <label key={star} className="x-stars__option">
            <input
              type="radio"
              name="response-rating"
              className="x-stars__input lgd-visually-hidden"
              value={star}
              checked={value === star}
              onChange={() => onChange(star)}
            />
            <svg
              className={star <= value ? 'x-stars__star x-stars__star--on' : 'x-stars__star'}
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
            </svg>
            <span className="lgd-visually-hidden">{star === 1 ? '1 star' : `${star} stars`}</span>
          </label>
        ))}
      </fieldset>
      <p className="x-stars__value lgd-tabular">{value ? `${value} out of 5` : 'Not rated. You can leave this empty.'}</p>
    </NewPart>
  );
}

interface Point {
  x: number;
  y: number;
}

function SignaturePad({ signed, onSignedChange, error }: { signed: boolean; onSignedChange: (signed: boolean) => void; error?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokes = useRef<Point[][]>([]);
  const drawing = useRef(false);

  function redraw() {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const ratio = window.devicePixelRatio || 1;
    const box = canvas.getBoundingClientRect();
    const width = Math.round(box.width * ratio);
    const height = Math.round(box.height * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, box.width, box.height);
    // The ink takes the canvas's text colour, which comes from a token.
    context.strokeStyle = getComputedStyle(canvas).color;
    context.lineWidth = 2;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    for (const stroke of strokes.current) {
      context.beginPath();
      context.moveTo(stroke[0].x, stroke[0].y);
      for (const point of stroke) context.lineTo(point.x, point.y);
      context.stroke();
    }
  }

  useEffect(() => {
    redraw();
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(redraw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  function pointAt(event: ReactPointerEvent<HTMLCanvasElement>): Point {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }

  function start(event: ReactPointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drawing.current = true;
    strokes.current.push([pointAt(event)]);
    redraw();
  }

  function move(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    strokes.current[strokes.current.length - 1].push(pointAt(event));
    redraw();
  }

  function end() {
    if (!drawing.current) return;
    drawing.current = false;
    onSignedChange(true);
  }

  function clear() {
    strokes.current = [];
    redraw();
    onSignedChange(false);
  }

  return (
    <NewPart
      name="signature-pad"
      job="Let the reviewer sign the review by drawing with a finger, mouse or pen"
      why="No component takes freehand drawing"
      className="x-signature"
    >
      <span className="x-signature__label" id="signature-label">
        Signature
      </span>
      <canvas
        ref={canvasRef}
        className={error ? 'x-signature__canvas x-signature__canvas--invalid' : 'x-signature__canvas'}
        role="img"
        aria-labelledby="signature-label signature-state"
        aria-describedby="signature-message"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      />
      <span id="signature-state" className="lgd-visually-hidden">
        {signed ? 'drawn' : 'empty'}
      </span>
      <div className="x-signature__foot">
        <p id="signature-message" className={error ? 'x-signature__error' : 'x-signature__hint'}>
          {error ? `Problem: ${error}` : 'Draw inside the box with a finger, mouse or pen.'}
        </p>
        <Button size="sm" kind="quiet" disabled={!signed} onClick={clear}>
          Clear signature
        </Button>
      </div>
    </NewPart>
  );
}

/* The screen. */

export function IncidentReview() {
  const [severity, setSeverity] = useState('');
  const [rating, setRating] = useState(0);
  const [name, setName] = useState('');
  const [signed, setSigned] = useState(false);
  const [typedOnly, setTypedOnly] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [asking, setAsking] = useState(false);
  const [closedAt, setClosedAt] = useState('');

  const severityRef = useRef<HTMLDivElement | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const typedOnlyRef = useRef<HTMLInputElement | null>(null);
  const closedRef = useRef<HTMLParagraphElement | null>(null);

  const closed = closedAt !== '';
  const trimmedName = name.trim();

  const problems = {
    severity: severity ? undefined : 'Choose a severity. The suggestion below is only a suggestion.',
    name: trimmedName ? undefined : 'Type your full name, as it should appear on the review.',
    signature: signed || typedOnly ? undefined : 'Draw your signature, or tick the box below to sign with your typed name.',
  };

  // Pressing the button and pressing Ctrl+Enter do the same thing: check, then ask. Neither closes without the sheet.
  function requestClose() {
    if (closed || asking) return;
    setAttempted(true);
    if (problems.severity) {
      severityRef.current?.querySelector('input')?.focus();
    } else if (problems.name) {
      nameRef.current?.focus();
    } else if (problems.signature) {
      typedOnlyRef.current?.focus();
    } else {
      setAsking(true);
    }
  }

  const latestRequest = useRef(requestClose);
  latestRequest.current = requestClose;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        latestRequest.current();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (closed) closedRef.current?.focus();
  }, [closed]);

  function close() {
    setAsking(false);
    setClosedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  }

  return (
    <Page>
      <PageHead
        eyebrow="Terra One · Incident review"
        title={RESOURCE}
        lede="This storage bucket was public by mistake for three hours on 14 November 2026, from 09:14 to 12:14 UTC."
      />

      <Section heading="Severity">
        <Section heading="Suggested severity" level={3} ai>
          <Card flush>
            <LeadList>
              <LeadRow lead="Suggestion">
                <span className="lgd-strong">{SUGGESTION.severity}</span>
              </LeadRow>
              <LeadRow lead="Reason">{SUGGESTION.reason}</LeadRow>
              {SUGGESTION.sources.map((source, index) => (
                <LeadRow key={source} lead={`Source ${index + 1}`}>
                  {source}
                </LeadRow>
              ))}
              <LeadRow lead="Confidence">{SUGGESTION.confidence}</LeadRow>
            </LeadList>
          </Card>
        </Section>
        <div ref={severityRef}>
          <RadioGroup
            label="Your decision"
            value={severity}
            onChange={setSeverity}
            disabled={closed}
            hint="Nothing is chosen for you. The severity is yours to set."
            error={attempted ? problems.severity : undefined}
          >
            {SEVERITIES.map((level) => (
              <Radio key={level} value={level} label={level} />
            ))}
          </RadioGroup>
        </div>
      </Section>

      <Section heading="Timeline, 14 November (UTC)">
        <Card flush>
          <LeadList>
            {EVENTS.map((event) => (
              <LeadRow key={event.time} lead={<time className="lgd-tabular">{event.time}</time>}>
                <span className="lgd-strong">{event.actor}</span> {event.action}
              </LeadRow>
            ))}
          </LeadList>
        </Card>
      </Section>

      <Section heading="Policy change">
        <PolicyChange />
      </Section>

      <Section heading="People affected">
        <p>Their email addresses and session tokens were in the exported logs.</p>
        <Card flush>
          <RowList label="People affected">
            {PEOPLE.map((person) => (
              <Row
                key={person.name}
                leading={<Avatar name={person.name} />}
                name={person.name}
                detail={person.team}
                meta={person.note}
                trailing={person.told ? undefined : <Badge tone="caution">Not told</Badge>}
              />
            ))}
          </RowList>
        </Card>
      </Section>

      <Section heading="How well did we respond?">
        <StarRating value={rating} onChange={setRating} disabled={closed} />
      </Section>

      <Section heading="Sign-off">
        {closed ? (
          <>
            <p ref={closedRef} tabIndex={-1} role="status" className="lgd-strong">
              Incident closed
            </p>
            <p>
              Closed by {trimmedName} at {closedAt}, with severity {severity}
              {rating ? ` and a response rating of ${rating} out of 5` : ''}. It can't be reopened.
            </p>
          </>
        ) : (
          <>
            <Field
              ref={nameRef}
              label="Your full name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              error={attempted ? problems.name : undefined}
            />
            <SignaturePad signed={signed} onSignedChange={setSigned} error={attempted ? problems.signature : undefined} />
            <Checkbox
              ref={typedOnlyRef}
              label="I can't draw a signature. Sign with my typed name."
              checked={typedOnly}
              onChange={(event) => setTypedOnly(event.target.checked)}
            />
            <div className="lgd-actions">
              <Button kind="primary" onClick={requestClose}>
                Close the incident
              </Button>
            </div>
            <NewPart
              name="shortcut-hint"
              job="Tell the reviewer which keys do the same as the main button"
              why="No component shows keyboard keys"
              className="x-shortcut"
            >
              <p className="x-shortcut__text">
                Press <kbd className="x-shortcut__key">Ctrl</kbd>+<kbd className="x-shortcut__key">Enter</kbd> to close
              </p>
            </NewPart>
          </>
        )}
      </Section>

      <ConfirmSheet
        open={asking}
        title={`Close the incident for ${RESOURCE}?`}
        confirmLabel="Close the incident"
        kind="primary"
        onConfirm={close}
        onCancel={() => setAsking(false)}
      >
        The review is saved with severity {severity}, signed by {trimmedName}. A closed incident can't be reopened or
        edited. This can't be undone.
      </ConfirmSheet>
    </Page>
  );
}
