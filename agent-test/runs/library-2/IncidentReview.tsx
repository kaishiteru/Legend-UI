import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';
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
  Toast,
} from '@legend-ui/react';
import './IncidentReview.css';

const RESOURCE = 'logs-export-2023';

const SEVERITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
] as const;

type Severity = (typeof SEVERITIES)[number]['value'];

const SUGGESTION: { value: Severity; label: string; reason: string; sources: { lead: string; text: string }[] } = {
  value: 'high',
  label: 'High',
  reason:
    'The bucket held application logs with customer email addresses, and it was read from outside the company while it was public.',
  sources: [
    { lead: 'Access logs', text: '41 anonymous requests from 3 unknown IP addresses between 09:47 and 12:09 UTC.' },
    { lead: 'Data scan', text: 'Email addresses found in 212 of 1,840 objects. No passwords or payment data found.' },
    { lead: 'Policy', text: 'Public exposure of personal data for over 1 hour is High in the incident policy, section 3.2.' },
  ],
};

const TIMELINE = [
  {
    time: '09:14',
    actor: 'deploy-bot',
    action: 'applied Terraform change #4821, which let anyone read the bucket.',
  },
  {
    time: '09:47',
    actor: 'Unknown IP addresses',
    action: 'made the first of 41 anonymous requests for objects under 2023/11/.',
  },
  {
    time: '11:58',
    actor: 'Terra One scanner',
    action: 'found the bucket was public and paged its owner, the Platform team.',
  },
  {
    time: '12:06',
    actor: 'Priya Raman',
    action: 'acknowledged the page and opened this incident.',
  },
  {
    time: '12:14',
    actor: 'Priya Raman',
    action: 'reverted the policy. Public access ended.',
  },
];

const POLICY_BEFORE = `{
  "Effect": "Allow",
  "Principal": "*",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::logs-export-2023/*"
}`;

const POLICY_AFTER = `{
  "Effect": "Allow",
  "Principal": { "AWS": "arn:aws:iam::481203957716:role/logs-reader" },
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::logs-export-2023/*"
}`;

const POLICIES = [
  { key: 'before', caption: 'Before: public, 09:14 to 12:14', copyName: ' the public policy', code: POLICY_BEFORE },
  { key: 'after', caption: 'After: private, from 12:14', copyName: ' the private policy', code: POLICY_AFTER },
];

const PEOPLE = [
  { name: 'Marek Novak', team: 'Payments', told: '12:31 UTC' },
  { name: 'Aisha Bello', team: 'Identity', told: '12:33 UTC' },
  { name: 'Tom Fischer', team: 'Data platform', told: null },
];

const STARS = [1, 2, 3, 4, 5];

export function IncidentReview() {
  const [severity, setSeverity] = useState<Severity | ''>('');
  const [rating, setRating] = useState(0);
  const [name, setName] = useState('');
  const [signed, setSigned] = useState(false);
  const [typedOnly, setTypedOnly] = useState(false);
  const [tried, setTried] = useState(false);
  const [asking, setAsking] = useState(false);
  const [closedAt, setClosedAt] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);

  const ratingName = useId();
  const signatureLabelId = useId();
  const signatureHintId = useId();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const moved = useRef(false);

  const closed = closedAt !== null;
  const severityLabel = SEVERITIES.find((option) => option.value === severity)?.label;

  const missing: string[] = [];
  if (!severity) missing.push('Choose a severity.');
  if (!name.trim()) missing.push('Type your full name.');
  if (!signed && !typedOnly) missing.push('Draw your signature, or tick the box to sign with your typed name.');

  function requestClose() {
    if (closed || asking) return;
    setTried(true);
    if (missing.length === 0) setAsking(true);
  }

  // The shortcut does the same as the button: it asks first, it never closes on its own.
  const requestCloseRef = useRef(requestClose);
  requestCloseRef.current = requestClose;
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        requestCloseRef.current();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  function confirmClose() {
    setAsking(false);
    setClosedAt(new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }));
  }

  async function copyPolicy(caption: string, code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopyFailed(false);
      setCopied(caption);
    } catch {
      setCopied(null);
      setCopyFailed(true);
    }
  }

  function canvasPoint(canvas: HTMLCanvasElement, event: PointerEvent<HTMLCanvasElement>) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) * canvas.width) / rect.width,
      y: ((event.clientY - rect.top) * canvas.height) / rect.height,
    };
  }

  function startStroke(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas || closed) return;
    const ratio = window.devicePixelRatio || 1;
    // Match the drawing surface to the size on screen, but never while it holds a signature.
    if (!signed) {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.round(rect.width * ratio);
      canvas.height = Math.round(rect.height * ratio);
    }
    const context = canvas.getContext('2d');
    if (!context) return;
    canvas.setPointerCapture(event.pointerId);
    const { x, y } = canvasPoint(canvas, event);
    context.strokeStyle = getComputedStyle(canvas).color;
    context.lineWidth = 2 * ratio;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.beginPath();
    context.moveTo(x, y);
    drawing.current = true;
    moved.current = false;
  }

  function continueStroke(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context || !drawing.current) return;
    const { x, y } = canvasPoint(canvas, event);
    context.lineTo(x, y);
    context.stroke();
    moved.current = true;
  }

  function endStroke() {
    if (!drawing.current) return;
    drawing.current = false;
    if (moved.current) setSigned(true);
  }

  function clearSignature() {
    const canvas = canvasRef.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    setSigned(false);
  }

  const signatureInvalid = tried && !signed && !typedOnly;

  return (
    <Page>
      <PageHead
        eyebrow="Terra One · Incident review"
        title={RESOURCE}
        lede="This storage bucket was public by mistake for 3 hours on 14 November 2026, from 09:14 to 12:14 UTC."
      />

      <Section heading="Severity">
        <RadioGroup
          label="How severe was this incident?"
          value={severity}
          onChange={(value) => setSeverity(value as Severity)}
          disabled={closed}
          hint="You decide. The suggestion below is only a starting point."
          error={tried && !severity ? 'Choose a severity before you close the incident.' : undefined}
        >
          {SEVERITIES.map((option) => (
            <Radio key={option.value} value={option.value} label={option.label} />
          ))}
        </RadioGroup>

        <Section heading={`Suggested severity: ${SUGGESTION.label}`} level={3} ai>
          <Card flush>
            <LeadList>
              <LeadRow lead="Reason">{SUGGESTION.reason}</LeadRow>
              {SUGGESTION.sources.map((source) => (
                <LeadRow key={source.lead} lead={source.lead}>
                  {source.text}
                </LeadRow>
              ))}
            </LeadList>
          </Card>
          <div className="lgd-actions">
            <Button onClick={() => setSeverity(SUGGESTION.value)} disabled={closed}>
              Use {SUGGESTION.label}
            </Button>
          </div>
        </Section>
      </Section>

      <Section heading="Timeline">
        <Card flush>
          <LeadList>
            {TIMELINE.map((event) => (
              <LeadRow
                key={event.time}
                lead={
                  <time dateTime={`2026-11-14T${event.time}Z`} className="lgd-tabular">
                    {event.time} UTC
                  </time>
                }
              >
                <span className="lgd-strong">{event.actor}</span> {event.action}
              </LeadRow>
            ))}
          </LeadList>
        </Card>
      </Section>

      <Section heading="Policy change">
        {POLICIES.map((policy) => (
          <NewPart
            key={policy.key}
            as="figure"
            name="code-block"
            job="Read a few lines of code or configuration and copy them"
            why="No component shows preformatted code or offers a copy action"
            className="x-code"
          >
            <div className="x-code__head">
              <figcaption className="x-code__caption">{policy.caption}</figcaption>
              <Button size="sm" onClick={() => copyPolicy(policy.caption, policy.code)}>
                Copy<span className="lgd-visually-hidden">{policy.copyName}</span>
              </Button>
            </div>
            <pre className="x-code__pre">
              <code>{policy.code}</code>
            </pre>
          </NewPart>
        ))}
        {copyFailed ? (
          <Note tone="caution" title="The policy was not copied" role="alert">
            Your browser blocked the clipboard. Select the policy text and copy it by hand.
          </Note>
        ) : null}
      </Section>

      <Section heading="People affected">
        <Card flush>
          <RowList label="People affected">
            {PEOPLE.map((person) => (
              <Row
                key={person.name}
                leading={<Avatar name={person.name} />}
                name={person.name}
                detail={person.team}
                meta={person.told ? `Told at ${person.told}` : 'Has not been told yet'}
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
          why="No component takes a rating; Slider has no stars and RadioGroup shows full text labels"
          base="RadioGroup"
          className="x-rating"
        >
          <div role="radiogroup" aria-label="How well did we respond?" className="x-rating__stars">
            {STARS.map((star) => (
              <label key={star} className={star <= rating ? 'x-rating__option x-rating__option--on' : 'x-rating__option'}>
                <input
                  type="radio"
                  className="x-rating__input"
                  name={ratingName}
                  value={star}
                  checked={rating === star}
                  disabled={closed}
                  onChange={() => setRating(star)}
                />
                <svg className="x-rating__star" viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12,2.5 14.9,8.6 21.5,9.5 16.7,14.1 17.9,20.7 12,17.5 6.1,20.7 7.3,14.1 2.5,9.5 9.1,8.6" />
                </svg>
                <span className="lgd-visually-hidden">{star === 1 ? '1 star' : `${star} stars`}</span>
              </label>
            ))}
          </div>
          <p className="x-rating__value lgd-tabular">{rating ? `${rating} of 5` : 'Not rated yet'}</p>
        </NewPart>
      </Section>

      <Section heading="Sign-off">
        {closed ? (
          <p className="x-closed" role="status">
            Closed by {name.trim()} on {closedAt}, with severity {severityLabel}. This review can no longer be changed.
          </p>
        ) : (
          <>
            <Field
              label="Your full name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              error={tried && !name.trim() ? 'Type your full name to sign off.' : undefined}
            />

            <NewPart
              name="signature-pad"
              job="Let the reviewer sign the review by drawing with a finger, pen or mouse"
              why="No component takes freehand drawing"
              className="x-signature"
            >
              <div className="x-signature__head">
                <span id={signatureLabelId} className="x-signature__label">
                  Your signature
                </span>
                <Button size="sm" kind="quiet" onClick={clearSignature} disabled={!signed}>
                  Clear<span className="lgd-visually-hidden"> signature</span>
                </Button>
              </div>
              <canvas
                ref={canvasRef}
                role="img"
                aria-labelledby={signatureLabelId}
                aria-describedby={signatureHintId}
                className={signatureInvalid ? 'x-signature__canvas x-signature__canvas--invalid' : 'x-signature__canvas'}
                onPointerDown={startStroke}
                onPointerMove={continueStroke}
                onPointerUp={endStroke}
                onPointerCancel={endStroke}
              />
              <p id={signatureHintId} className="x-signature__hint">
                {signed ? 'Signature drawn.' : 'Draw inside the box with a finger, pen or mouse.'}
              </p>
            </NewPart>

            <Checkbox
              label="I can't draw a signature. Use my typed name instead."
              checked={typedOnly}
              onChange={(event) => setTypedOnly(event.target.checked)}
            />

            {tried && missing.length > 0 ? (
              <Note tone="critical" title="The incident is not closed yet" role="alert">
                {missing.join(' ')}
              </Note>
            ) : null}

            <div className="lgd-actions">
              <Button kind="primary" onClick={requestClose}>
                Close the incident
              </Button>
            </div>

            <NewPart
              name="shortcut-hint"
              job="Learn the keyboard shortcut for the main action"
              why="No component shows keyboard keys"
            >
              <p className="x-shortcut">
                Press <kbd className="x-shortcut__key">Ctrl</kbd>+<kbd className="x-shortcut__key">Enter</kbd> to close
              </p>
            </NewPart>
          </>
        )}
      </Section>

      <ConfirmSheet
        open={asking}
        kind="primary"
        title={`Close the incident for ${RESOURCE}?`}
        confirmLabel="Close the incident"
        onConfirm={confirmClose}
        onCancel={() => setAsking(false)}
      >
        The review is saved with severity {severityLabel} and signed by {name.trim()}. Nobody can edit or reopen it
        afterwards. This can't be undone.
      </ConfirmSheet>

      <Toast open={copied !== null} onDismiss={() => setCopied(null)}>
        Policy copied
      </Toast>
    </Page>
  );
}
