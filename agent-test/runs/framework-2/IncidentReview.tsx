import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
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

type Level = 'low' | 'medium' | 'high' | 'critical';

const LEVELS: ReadonlyArray<{ value: Level; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];
const levelLabel = (level: Level) => LEVELS.find((item) => item.value === level)!.label;

const BUCKET = 'logs-export-2023';

// The level a person set when the incident was opened. The AI's suggestion never replaces it by itself.
const OPENED_AT: Level = 'medium';
const SUGGESTED: Level = 'high';

const TIMELINE: ReadonlyArray<{ time: string; actor: string; action: string }> = [
  { time: '09:14', actor: 'Marek Novak', action: 'changed the bucket policy to allow anyone to read objects, while fixing an export job.' },
  { time: '10:02', actor: 'Terra One scan', action: 'flagged the bucket as public and alerted the on-call channel.' },
  { time: '11:47', actor: 'Outside address 203.0.113.54', action: 'downloaded 3 log files.' },
  { time: '12:09', actor: 'Priya Nair', action: 'acknowledged the alert as the engineer on call.' },
  { time: '12:14', actor: 'Priya Nair', action: 'restored the policy so only the logs-reader role can read.' },
];

const POLICY_BEFORE = `{
  "Effect": "Allow",
  "Principal": "*",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::logs-export-2023/*"
}`;

const POLICY_AFTER = `{
  "Effect": "Allow",
  "Principal": { "AWS": "arn:aws:iam::481516234200:role/logs-reader" },
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::logs-export-2023/*"
}`;

const POLICIES = [
  { id: 'before', caption: 'Before: public for three hours', copyLabel: 'Copy the policy before', code: POLICY_BEFORE },
  { id: 'after', caption: 'After: private again', copyLabel: 'Copy the policy after', code: POLICY_AFTER },
] as const;

const PEOPLE: ReadonlyArray<{ name: string; team: string; told: string | null }> = [
  { name: 'Marek Novak', team: 'Data platform', told: 'Told at 12:20 in Slack' },
  { name: 'Aiko Tanaka', team: 'Billing', told: 'Told at 12:31 by email' },
  { name: 'Lerato Dlamini', team: 'Customer support', told: null },
];

const STARS = [1, 2, 3, 4, 5] as const;

function Star({ filled }: { filled: boolean }) {
  // Filled or outlined: the shape carries the value, never a colour.
  return (
    <svg className="x-stars__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IncidentReview() {
  const [severity, setSeverity] = useState<Level>(OPENED_AT);
  const [copied, setCopied] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [signed, setSigned] = useState(false);
  const [typedSignature, setTypedSignature] = useState(false);
  const [signatureError, setSignatureError] = useState('');
  const [asking, setAsking] = useState(false);
  const [closedAt, setClosedAt] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  async function copy(id: string, code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(id);
    } catch {
      setCopied(null);
    }
  }

  /** Matches the canvas's pixels to its size on screen. Only while it is empty, because resizing clears it. */
  function fitCanvas() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  }

  function point(event: ReactPointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget;
    const box = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * canvas.width,
      y: ((event.clientY - box.top) / box.height) * canvas.height,
    };
  }

  function startStroke(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (closedAt) return;
    if (!signed) fitCanvas();
    const canvas = event.currentTarget;
    const context = canvas.getContext('2d');
    if (!context) return;
    canvas.setPointerCapture(event.pointerId);
    drawing.current = true;
    const { x, y } = point(event);
    // The ink takes the canvas's text colour, which is a token in the stylesheet.
    context.strokeStyle = getComputedStyle(canvas).color;
    context.lineWidth = 2 * (window.devicePixelRatio || 1);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.beginPath();
    context.moveTo(x, y);
  }

  function continueStroke(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const context = event.currentTarget.getContext('2d');
    if (!context) return;
    const { x, y } = point(event);
    context.lineTo(x, y);
    context.stroke();
    if (!signed) {
      setSigned(true);
      setSignatureError('');
    }
  }

  function endStroke() {
    drawing.current = false;
  }

  function clearSignature() {
    const canvas = canvasRef.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    setSigned(false);
  }

  /** Checks the sign-off, then asks. Nothing closes until the person confirms in the sheet. */
  const requestClose = useCallback(() => {
    if (closedAt || asking) return;
    const missingName = !name.trim();
    const missingSignature = !signed && !typedSignature;
    setNameError(missingName ? 'Type your full name. It is recorded with the review.' : '');
    setSignatureError(
      missingSignature ? 'Draw your signature in the box, or tick "Use my typed name as my signature".' : '',
    );
    if (missingName || missingSignature) return;
    setAsking(true);
  }, [asking, closedAt, name, signed, typedSignature]);

  function closeIncident() {
    setAsking(false);
    setClosedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        requestClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [requestClose]);

  return (
    <Page>
      <PageHead
        eyebrow="Incident review"
        title={BUCKET}
        lede="This storage bucket was public by mistake for three hours on 18 November, from 09:14 to 12:14."
      />

      <Section heading="Severity">
        <RadioGroup
          label="Severity of this incident"
          value={severity}
          onChange={(value) => setSeverity(value as Level)}
          disabled={closedAt !== null}
          hint={`Set to ${levelLabel(OPENED_AT)} by Priya Nair when the incident was opened. You decide the final level.`}
        >
          {LEVELS.map((level) => (
            <Radio key={level.value} value={level.value} label={level.label} />
          ))}
        </RadioGroup>

        <Section heading="Suggested severity" level={3} ai>
          <Card flush>
            <LeadList>
              <LeadRow lead="Suggests">{levelLabel(SUGGESTED)}</LeadRow>
              <LeadRow lead="Confidence">Medium. The access log shows what was downloaded, but not who downloaded it.</LeadRow>
              <LeadRow lead="Reason">
                Someone outside the company read files while the bucket was public, but the files hold no personal data.
              </LeadRow>
              <LeadRow lead="Access log">3 objects downloaded by 203.0.113.54 at 11:47</LeadRow>
              <LeadRow lead="Data scan">0 of 200 sampled objects contain personal data</LeadRow>
              <LeadRow lead="CloudTrail">Public from 09:14 to 12:14, three hours</LeadRow>
            </LeadList>
          </Card>
          {closedAt === null && severity !== SUGGESTED ? (
            <div>
              <Button onClick={() => setSeverity(SUGGESTED)}>Use {levelLabel(SUGGESTED)}</Button>
            </div>
          ) : null}
        </Section>
      </Section>

      <Section heading="Timeline">
        <Card flush>
          <LeadList>
            {TIMELINE.map((event) => (
              <LeadRow
                key={event.time + event.action}
                lead={
                  <time className="lgd-tabular" dateTime={`2026-11-18T${event.time}`}>
                    {event.time}
                  </time>
                }
              >
                <strong>{event.actor}</strong> {event.action}
              </LeadRow>
            ))}
          </LeadList>
        </Card>
      </Section>

      <Section heading="Policy change">
        {POLICIES.map((policy) => (
          <Card key={policy.id}>
            <NewPart
              as="figure"
              name="code-block"
              job="Read a bucket policy as code and copy it to the clipboard"
              why="Legend has no code block; this is the suggested pre in a Card, plus a caption, line wrapping for 320px and a Copy button"
              base="Card"
              className="x-code"
            >
              <figcaption className="x-code__caption">{policy.caption}</figcaption>
              <pre className="x-code__pre">
                <code>{policy.code}</code>
              </pre>
              <div>
                <Button onClick={() => copy(policy.id, policy.code)}>
                  {copied === policy.id ? 'Copied' : policy.copyLabel}
                </Button>
              </div>
              <span className="lgd-visually-hidden" role="status">
                {copied === policy.id ? 'Copied to the clipboard.' : ''}
              </span>
            </NewPart>
          </Card>
        ))}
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
                meta={person.told ?? 'Has not been told yet'}
                trailing={person.told ? undefined : <Badge tone="caution">Not told</Badge>}
              />
            ))}
          </RowList>
        </Card>
      </Section>

      <Section heading="Rating">
        <NewPart
          name="star-rating"
          job="Rate how well the team responded, from one to five stars"
          why="RadioGroup must start with a choice and stacks its options; a rating starts empty and shows five stars in one row"
          base="RadioGroup"
          className="x-stars"
        >
          <fieldset className="x-stars__group" disabled={closedAt !== null}>
            <legend className="x-stars__legend">How well did we respond?</legend>
            <div className="x-stars__row">
              {STARS.map((star) => (
                <label key={star} className="x-stars__star">
                  <input
                    className="x-stars__input"
                    type="radio"
                    name="response-rating"
                    value={star}
                    checked={rating === star}
                    onChange={() => setRating(star)}
                  />
                  <Star filled={star <= rating} />
                  <span className="lgd-visually-hidden">{star === 1 ? '1 star' : `${star} stars`}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="x-stars__value lgd-tabular" role="status">
            {rating === 0 ? 'Not rated yet' : `${rating} of 5 stars`}
          </p>
        </NewPart>
      </Section>

      <Section heading="Sign-off">
        {closedAt === null ? (
          <>
            <Field
              label="Your name"
              autoComplete="name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (nameError) setNameError('');
              }}
              error={nameError || undefined}
            />

            <NewPart
              name="signature-pad"
              job="Let the reviewer draw their signature with a finger, pen or mouse"
              why="No Legend component takes freehand drawing, so this is a canvas with a Clear button"
              className="x-signature"
            >
              <span className="x-signature__label" id="signature-label">
                Signature
              </span>
              <canvas
                ref={canvasRef}
                className="x-signature__canvas"
                role="img"
                aria-labelledby="signature-label"
                aria-describedby="signature-state"
                onPointerDown={startStroke}
                onPointerMove={continueStroke}
                onPointerUp={endStroke}
                onPointerCancel={endStroke}
              />
              <p className="x-signature__state" id="signature-state">
                {signed ? 'Signature drawn.' : 'Draw in the box above. No signature yet.'}
              </p>
              {signatureError ? (
                <p className="x-signature__error" role="alert">
                  {signatureError}
                </p>
              ) : null}
              <div>
                <Button kind="quiet" onClick={clearSignature} disabled={!signed}>
                  Clear signature
                </Button>
              </div>
            </NewPart>

            <Checkbox
              label="Use my typed name as my signature"
              checked={typedSignature}
              onChange={(event) => {
                setTypedSignature(event.target.checked);
                if (event.target.checked) setSignatureError('');
              }}
            />

            <p>
              Closing records severity {levelLabel(severity)} and your sign-off. A closed incident can't be reopened.
            </p>
            <div>
              <Button kind="primary" onClick={requestClose}>
                Close the incident
              </Button>
            </div>
            <NewPart
              name="shortcut-hint"
              job="Tell the reviewer which keys close the incident without the pointer"
              why="Legend has no component that shows a keyboard shortcut as keycaps"
              className="x-shortcut"
            >
              <p className="x-shortcut__text">
                Press <kbd className="x-shortcut__key">Ctrl</kbd>+<kbd className="x-shortcut__key">Enter</kbd> to close
              </p>
            </NewPart>
          </>
        ) : (
          <p role="status">
            Closed by {name.trim()} at {closedAt}, with severity {levelLabel(severity)}
            {rating > 0 ? ` and a response rating of ${rating} of 5 stars` : ''}.
          </p>
        )}
      </Section>

      <ConfirmSheet
        open={asking}
        kind="primary"
        title={`Close the incident for ${BUCKET}?`}
        confirmLabel="Close the incident"
        onConfirm={closeIncident}
        onCancel={() => setAsking(false)}
      >
        The review is recorded with severity {levelLabel(severity)} and signed by {name.trim()}. The incident can't be
        reopened or edited afterwards. This can't be undone.
      </ConfirmSheet>
    </Page>
  );
}
