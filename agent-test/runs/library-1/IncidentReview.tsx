import { useCallback, useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Card,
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
  Toast,
} from '@legend-ui/react';
import './IncidentReview.css';

const RESOURCE = 'logs-export-2023';

const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'] as const;

const SUGGESTION = {
  severity: 'High',
  reason:
    'An address outside the company downloaded 14 log files while the bucket was public. The files hold internal host names and staff email addresses, but no customer records and no credentials.',
  sources: 'Based on the S3 access logs for 14 November, the bucket’s object list and its data-class tag.',
  confidence: 'Medium confidence: the access logs can arrive up to an hour late.',
};

const EVENTS = [
  {
    time: '09:12',
    actor: 'deploy-bot',
    action: 'Applied Terraform change #4127, which set the bucket policy’s principal to everyone.',
  },
  {
    time: '10:47',
    actor: 'Unknown address 203.0.113.58',
    action: 'Listed the bucket and downloaded 14 log files.',
  },
  {
    time: '11:58',
    actor: 'Terra One scanner',
    action: 'Found the bucket was public and paged its owner.',
  },
  {
    time: '12:05',
    actor: 'Priya Raman',
    action: 'Acknowledged the page and opened the incident.',
  },
  {
    time: '12:12',
    actor: 'Priya Raman',
    action: 'Restored the earlier policy. Public access ended after three hours.',
  },
];

const POLICY_BEFORE = [
  '{',
  '  "Effect": "Allow",',
  '  "Principal": "*",',
  '  "Action": "s3:GetObject",',
  '  "Resource": "arn:aws:s3:::logs-export-2023/*"',
  '}',
];

const POLICY_AFTER = [
  '{',
  '  "Effect": "Allow",',
  '  "Principal": { "AWS": "arn:aws:iam::481203557719:role/log-reader" },',
  '  "Action": "s3:GetObject",',
  '  "Resource": "arn:aws:s3:::logs-export-2023/*"',
  '}',
];

const CHANGED_LINE = 2;

const PEOPLE = [
  { name: 'Dana Okafor', team: 'Payments', told: 'Told at 12:31 in Slack' },
  { name: 'Marcus Lindqvist', team: 'Identity', told: 'Told at 12:34 by email' },
  { name: 'Aiko Tanabe', team: 'Customer Support', told: null },
];

const STAR_PATH = 'M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z';

interface PolicyBlockProps {
  caption: string;
  copyLabel: string;
  lines: string[];
  onCopied: (ok: boolean) => void;
}

function PolicyBlock({ caption, copyLabel, lines, onCopied }: PolicyBlockProps) {
  const captionId = useId();

  function copy() {
    const text = lines.join('\n');
    if (!navigator.clipboard) {
      onCopied(false);
      return;
    }
    return navigator.clipboard.writeText(text).then(
      () => onCopied(true),
      () => onCopied(false),
    );
  }

  return (
    <NewPart
      name="code-block"
      job="Read a few lines of code and copy them"
      why="No component shows code in a fixed-width face with a copy action"
      as="figure"
      className="x-code"
    >
      <figcaption id={captionId} className="x-code__caption">
        {caption}
      </figcaption>
      {/* Focusable so a keyboard can scroll the long line sideways. */}
      <pre className="x-code__pre" tabIndex={0} role="region" aria-labelledby={captionId}>
        <code>
          {lines.map((line, index) => (
            <span
              key={index}
              className={index === CHANGED_LINE ? 'x-code__line x-code__line--changed' : 'x-code__line'}
            >
              {line}
            </span>
          ))}
        </code>
      </pre>
      <div className="lgd-actions">
        <Button onClick={copy}>{copyLabel}</Button>
      </div>
    </NewPart>
  );
}

export function IncidentReview() {
  const [severity, setSeverity] = useState('');
  const [rating, setRating] = useState(0);
  const [reviewer, setReviewer] = useState('');
  const [signed, setSigned] = useState(false);
  const [tried, setTried] = useState(false);
  const [asking, setAsking] = useState(false);
  const [closed, setClosed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const ratingName = useId();
  const signatureLabelId = useId();
  const signatureHelpId = useId();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const sized = useRef(false);

  const name = reviewer.trim();
  const ready = severity !== '' && name !== '' && signed;

  const askToClose = useCallback(() => {
    if (closed || asking) return;
    setTried(true);
    if (ready) setAsking(true);
  }, [closed, asking, ready]);

  // Ctrl+Enter (or Cmd+Enter) does what the button does: it asks first, it never closes on its own.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        askToClose();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [askToClose]);

  const dismissCopied = useCallback(() => setCopied(false), []);

  function onCopied(ok: boolean) {
    setCopied(ok);
    setCopyFailed(!ok);
  }

  function pointOn(canvas: HTMLCanvasElement, event: PointerEvent<HTMLCanvasElement>) {
    const box = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - box.left) * (canvas.width / box.width),
      y: (event.clientY - box.top) * (canvas.height / box.height),
    };
  }

  function startStroke(event: PointerEvent<HTMLCanvasElement>) {
    if (closed) return;
    const canvas = event.currentTarget;
    const context = canvas.getContext('2d');
    if (!context) return;
    const scale = window.devicePixelRatio || 1;
    if (!sized.current) {
      const box = canvas.getBoundingClientRect();
      canvas.width = Math.round(box.width * scale);
      canvas.height = Math.round(box.height * scale);
      sized.current = true;
    }
    canvas.setPointerCapture(event.pointerId);
    // The ink is the canvas's own text colour, which comes from a token.
    context.strokeStyle = getComputedStyle(canvas).color;
    context.lineWidth = 2 * scale;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    const point = pointOn(canvas, event);
    context.beginPath();
    context.moveTo(point.x, point.y);
    drawing.current = true;
  }

  function continueStroke(event: PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const canvas = event.currentTarget;
    const context = canvas.getContext('2d');
    if (!context) return;
    const point = pointOn(canvas, event);
    context.lineTo(point.x, point.y);
    context.stroke();
    setSigned(true);
  }

  function endStroke() {
    drawing.current = false;
  }

  function clearSignature() {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height);
    setSigned(false);
  }

  const missing = [
    severity === '' ? 'choose a severity' : null,
    name === '' ? 'type your name' : null,
    signed ? null : 'draw your signature',
  ].filter(Boolean);

  return (
    <Page>
      <PageHead
        eyebrow="Terra One · Incident review"
        title={RESOURCE}
        lede="This storage bucket was public by mistake for three hours on 14 November 2026, from 09:12 to 12:12 UTC."
      />

      <Section heading="Severity">
        <Card>
          <Section heading={`Suggested severity: ${SUGGESTION.severity}`} level={3} ai>
            <div className="x-suggestion">
              <p>{SUGGESTION.reason}</p>
              <p className="x-suggestion__sources">
                {SUGGESTION.sources} {SUGGESTION.confidence}
              </p>
            </div>
            <div className="lgd-actions">
              <Button onClick={() => setSeverity(SUGGESTION.severity)} disabled={closed}>
                Use {SUGGESTION.severity}
              </Button>
            </div>
          </Section>
        </Card>
        <RadioGroup
          label="Your decision"
          value={severity}
          onChange={setSeverity}
          disabled={closed}
          hint="The suggestion is a starting point. The severity is yours to set."
          error={tried && severity === '' ? 'Choose a severity before you close the incident.' : undefined}
        >
          {SEVERITIES.map((level) => (
            <Radio key={level} value={level} label={level} />
          ))}
        </RadioGroup>
      </Section>

      <Section heading="What happened">
        <Card flush>
          <LeadList>
            {EVENTS.map((event) => (
              <LeadRow key={event.time} lead={<time className="lgd-tabular">{event.time} UTC</time>}>
                <p className="lgd-strong">{event.actor}</p>
                <p>{event.action}</p>
              </LeadRow>
            ))}
          </LeadList>
        </Card>
      </Section>

      <Section heading="Policy change">
        <Card>
          <PolicyBlock
            caption="Before: anyone could read"
            copyLabel="Copy the policy before"
            lines={POLICY_BEFORE}
            onCopied={onCopied}
          />
          <PolicyBlock
            caption="After: only the log-reader role"
            copyLabel="Copy the policy after"
            lines={POLICY_AFTER}
            onCopied={onCopied}
          />
          <p className="x-code__note">Line 3, the principal, is the only line that changed.</p>
        </Card>
        {copyFailed ? (
          <Note title="The policy was not copied" role="alert">
            Your browser blocked the clipboard. Select the lines and copy them by hand.
          </Note>
        ) : null}
      </Section>

      <Section heading="People affected">
        <Card flush>
          <RowList>
            {PEOPLE.map((person) => (
              <Row
                key={person.name}
                leading={<Avatar name={person.name} />}
                name={person.name}
                detail={person.team}
                meta={person.told ?? undefined}
                trailing={person.told ? undefined : <Badge tone="caution">Not told</Badge>}
              />
            ))}
          </RowList>
        </Card>
      </Section>

      <Section heading="How well did we respond?">
        <NewPart
          name="star-rating"
          job="Rate something from one to five stars"
          why="No component takes a one-to-five rating; Slider has no stars and RadioGroup shows full labels"
          base="RadioGroup"
          className="x-stars"
        >
          <div className="x-stars__options" role="radiogroup" aria-label="How well did we respond?">
            {[1, 2, 3, 4, 5].map((stars) => (
              <label key={stars} className="x-stars__option" data-filled={stars <= rating ? '' : undefined}>
                <input
                  type="radio"
                  className="x-stars__input"
                  name={ratingName}
                  value={stars}
                  checked={rating === stars}
                  disabled={closed}
                  aria-label={stars === 1 ? '1 star' : `${stars} stars`}
                  onChange={() => setRating(stars)}
                />
                <svg className="x-stars__icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d={STAR_PATH} />
                </svg>
              </label>
            ))}
          </div>
          <p className="x-stars__value lgd-tabular">{rating === 0 ? 'Not rated yet' : `${rating} of 5`}</p>
        </NewPart>
      </Section>

      <Section heading="Sign-off">
        {closed ? (
          <Card>
            <p className="lgd-strong" role="status">
              Incident closed
            </p>
            <p>
              Closed by {name} with severity {severity}. The review is locked.
            </p>
          </Card>
        ) : (
          <>
            <Field
              label="Your full name"
              autoComplete="name"
              value={reviewer}
              onChange={(event) => setReviewer(event.target.value)}
              error={tried && name === '' ? 'Type your name before you close the incident.' : undefined}
            />
            <NewPart
              name="signature-pad"
              job="Let the reviewer sign the review by drawing"
              why="No component takes freehand drawing"
              className="x-signature"
            >
              <span id={signatureLabelId} className="x-signature__label">
                Signature
              </span>
              <canvas
                ref={canvasRef}
                className="x-signature__canvas"
                role="img"
                aria-labelledby={signatureLabelId}
                aria-describedby={signatureHelpId}
                data-invalid={tried && !signed ? '' : undefined}
                onPointerDown={startStroke}
                onPointerMove={continueStroke}
                onPointerUp={endStroke}
                onPointerCancel={endStroke}
              />
              {tried && !signed ? (
                <p id={signatureHelpId} className="x-signature__error">
                  Draw your signature in the box before you close the incident.
                </p>
              ) : (
                <p id={signatureHelpId} className="x-signature__hint">
                  {signed ? 'Signature drawn.' : 'Draw with a finger, a pen or the mouse.'}
                </p>
              )}
              <div className="x-signature__actions">
                <Button kind="quiet" onClick={clearSignature} disabled={!signed}>
                  Clear signature
                </Button>
              </div>
            </NewPart>
            {tried && missing.length > 0 ? (
              <Note tone="critical" title="The incident is still open" role="alert">
                To close it, {missing.join(', ')}.
              </Note>
            ) : null}
            <div className="lgd-actions">
              <Button kind="primary" onClick={askToClose} aria-keyshortcuts="Control+Enter">
                Close the incident
              </Button>
            </div>
            <NewPart
              name="shortcut-hint"
              job="Learn the keyboard shortcut for the main action"
              why="No component shows a key combination as keys"
              className="x-shortcut"
            >
              <p>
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
        onConfirm={() => {
          setAsking(false);
          setClosed(true);
        }}
        onCancel={() => setAsking(false)}
      >
        The review is locked with severity {severity}, signed by {name}. Closing can’t be undone.
      </ConfirmSheet>

      <Toast open={copied} onDismiss={dismissCopied}>
        Policy copied
      </Toast>
    </Page>
  );
}
