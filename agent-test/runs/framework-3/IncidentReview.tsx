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
  StatusSheet,
} from '@legend-ui/react';
import './IncidentReview.css';

type Severity = 'low' | 'medium' | 'high' | 'critical';

const SEVERITIES: ReadonlyArray<{ value: Severity; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];
const severityLabel = (value: Severity) => SEVERITIES.find((item) => item.value === value)!.label;

// The rule ranks first (patterns/severity-review.md). The AI only suggests; the reviewer decides.
const RULE_SEVERITY: Severity = 'medium';
const AI_SEVERITY: Severity = 'high';

const TIMELINE = [
  { time: '09:14', who: 'Priya Raman', what: 'changed the bucket policy to allow public reads while testing a partner export.' },
  { time: '09:52', who: 'Unknown address 203.0.113.47', what: 'listed the bucket and fetched 2 objects.' },
  { time: '11:58', who: 'Terra One scan', what: 'flagged the bucket as public and paged the Data Platform on-call.' },
  { time: '12:09', who: 'Tomás Ferreira', what: 'answered the page and confirmed the bucket should be private.' },
  { time: '12:14', who: 'Tomás Ferreira', what: 'restored the earlier policy. Public access ended.' },
];

const POLICIES = [
  {
    id: 'before',
    label: 'Before, private',
    copyLabel: 'Copy the policy before',
    copied: 'The policy before was copied.',
    code: `{
  "Effect": "Allow",
  "Principal": { "AWS": "arn:aws:iam::481516234207:role/log-export" },
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::logs-export-2023/*"
}`,
  },
  {
    id: 'after',
    label: 'After, public',
    copyLabel: 'Copy the policy after',
    copied: 'The policy after was copied.',
    code: `{
  "Effect": "Allow",
  "Principal": "*",
  "Action": ["s3:GetObject", "s3:ListBucket"],
  "Resource": "arn:aws:s3:::logs-export-2023/*"
}`,
  },
];

const PEOPLE = [
  { name: 'Priya Raman', team: 'Data Platform', told: 'Told at 12:20 by Tomás Ferreira' },
  { name: 'Chidi Okonkwo', team: 'Security', told: 'Told at 12:31 by page' },
  { name: 'Hannah Lindqvist', team: 'Partner Integrations', told: null },
];

const STARS = [1, 2, 3, 4, 5];
const STAR_PATH = 'M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z';

export function IncidentReview() {
  const [severity, setSeverity] = useState<Severity>(RULE_SEVERITY);
  const [copied, setCopied] = useState('');
  const [rating, setRating] = useState(0);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [signed, setSigned] = useState(false);
  const [typedSignature, setTypedSignature] = useState(false);
  const [signatureError, setSignatureError] = useState('');
  const [asking, setAsking] = useState(false);
  const [closed, setClosed] = useState(false);
  const [done, setDone] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  // Match the canvas's pixels to its size on screen, once, so lines are sharp and land under the finger.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const box = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(box.width * ratio));
    canvas.height = Math.max(1, Math.round(box.height * ratio));
  }, []);

  function point(event: ReactPointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget;
    const box = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) * canvas.width) / box.width,
      y: ((event.clientY - box.top) * canvas.height) / box.height,
    };
  }

  function startDrawing(event: ReactPointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget;
    const context = canvas.getContext('2d');
    if (!context) return;
    canvas.setPointerCapture(event.pointerId);
    // The ink takes the canvas's text colour, which comes from a token in the CSS.
    context.strokeStyle = getComputedStyle(canvas).color;
    context.lineWidth = 2 * (window.devicePixelRatio || 1);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    const { x, y } = point(event);
    context.beginPath();
    context.moveTo(x, y);
    drawing.current = true;
  }

  function draw(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const context = event.currentTarget.getContext('2d');
    if (!context) return;
    const { x, y } = point(event);
    context.lineTo(x, y);
    context.stroke();
    if (!signed) setSigned(true);
    if (signatureError) setSignatureError('');
  }

  function stopDrawing() {
    drawing.current = false;
  }

  function clearSignature() {
    const canvas = canvasRef.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    setSigned(false);
  }

  async function copyPolicy(policy: (typeof POLICIES)[number]) {
    try {
      await navigator.clipboard.writeText(policy.code);
      setCopied(policy.copied);
    } catch {
      setCopied('The policy could not be copied. Select the text and copy it yourself.');
    }
  }

  // The button and the shortcut both end here. Neither closes anything: they open the ConfirmSheet.
  const askToClose = useCallback(() => {
    const noName = !name.trim();
    const noSignature = !signed && !typedSignature;
    setNameError(noName ? 'Type your full name. It is recorded with the sign-off.' : '');
    setSignatureError(noSignature ? 'Draw your signature in the box, or tick the box under it.' : '');
    if (!noName && !noSignature) setAsking(true);
  }, [name, signed, typedSignature]);

  useEffect(() => {
    if (closed || asking) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        askToClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closed, asking, askToClose]);

  function closeIncident() {
    setAsking(false);
    setClosed(true);
    setDone(true);
  }

  return (
    <Page>
      <PageHead
        eyebrow="Incident review"
        title="logs-export-2023"
        lede="This storage bucket was public by mistake for three hours on 28 November 2026."
      />

      <Section heading="Severity">
        <Card>
          <RadioGroup
            label="Severity of this incident"
            value={severity}
            onChange={(value) => setSeverity(value as Severity)}
            hint={`The rule "Public bucket, no personal data found" ranked it ${severityLabel(RULE_SEVERITY)}. You decide.`}
            disabled={closed}
          >
            {SEVERITIES.map((item) => (
              <Radio key={item.value} value={item.value} label={item.label} />
            ))}
          </RadioGroup>
        </Card>

        <Section heading="Suggested severity" level={3} ai>
          <Card flush>
            <LeadList>
              <LeadRow lead="Suggestion">{severityLabel(AI_SEVERITY)}</LeadRow>
              <LeadRow lead="Reason">
                Someone outside the company fetched 2 objects while the bucket was public, and the logs hold IP
                addresses and user IDs.
              </LeadRow>
              <LeadRow lead="Confidence">
                Medium. The access log shows the 2 fetches, but not whether the files were opened or kept.
              </LeadRow>
              <LeadRow lead="Access log">203.0.113.47 called ListObjects once and GetObject twice at 09:52</LeadRow>
              <LeadRow lead="Data scan">Both objects have "client_ip" and "user_id" columns</LeadRow>
            </LeadList>
          </Card>
          {closed ? null : (
            <div>
              <Button onClick={() => setSeverity(AI_SEVERITY)}>Use {severityLabel(AI_SEVERITY)}</Button>
            </div>
          )}
        </Section>
      </Section>

      <Section heading="Timeline">
        <p>28 November 2026. Times are in UTC.</p>
        <Card flush>
          <LeadList>
            {TIMELINE.map((event) => (
              <LeadRow key={event.time} lead={<span className="lgd-tabular">{event.time}</span>}>
                {event.who} {event.what}
              </LeadRow>
            ))}
          </LeadList>
        </Card>
      </Section>

      <Section heading="Policy change">
        <NewPart
          name="policy-compare"
          job="Read the bucket policy before and after the change, and copy either one."
          why="The kit's code block is a bare pre in a Card: it has no way to wrap long lines at 320px, to label two versions, or to copy the code."
          base="Card"
          className="x-policy"
        >
          {POLICIES.map((policy) => (
            <div key={policy.id} className="x-policy__version">
              <h3 className="x-policy__label" id={`policy-${policy.id}`}>
                {policy.label}
              </h3>
              <Card>
                <pre className="x-policy__code" aria-labelledby={`policy-${policy.id}`}>
                  <code>{policy.code}</code>
                </pre>
              </Card>
              <div>
                <Button onClick={() => copyPolicy(policy)}>{policy.copyLabel}</Button>
              </div>
            </div>
          ))}
          <p className="x-policy__status" role="status">
            {copied}
          </p>
        </NewPart>
        <p>Tomás Ferreira put the policy back to the "before" version at 12:14.</p>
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

      <Section heading="Rating">
        <NewPart
          name="star-rating"
          job="Rate how well the team responded, from one to five stars."
          why="RadioGroup must start with an option chosen and stacks its options as a list; a rating starts empty and reads as one row of stars."
          base="RadioGroup"
          as="div"
          className="x-rating"
        >
          <fieldset className="x-rating__group" disabled={closed}>
            <legend className="x-rating__legend">How well did we respond?</legend>
            <div className="x-rating__stars">
              {STARS.map((star) => (
                <label key={star} className="x-rating__star" data-filled={star <= rating ? '' : undefined}>
                  <input
                    className="lgd-visually-hidden x-rating__input"
                    type="radio"
                    name="response-rating"
                    value={star}
                    checked={rating === star}
                    onChange={() => setRating(star)}
                  />
                  <svg className="x-rating__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d={STAR_PATH} />
                  </svg>
                  <span className="lgd-visually-hidden">{star === 1 ? '1 star' : `${star} stars`}</span>
                </label>
              ))}
            </div>
            <p className="x-rating__value lgd-tabular">{rating ? `${rating} of 5 stars` : 'Not rated yet'}</p>
          </fieldset>
        </NewPart>
      </Section>

      <Section heading="Sign-off">
        {closed ? (
          <Card flush>
            <LeadList>
              <LeadRow lead="Closed by">{name.trim()}</LeadRow>
              <LeadRow lead="Severity">{severityLabel(severity)}</LeadRow>
              <LeadRow lead="Rating">{rating ? `${rating} of 5 stars` : 'Not rated'}</LeadRow>
              <LeadRow lead="Signature">{signed ? 'Drawn' : 'Typed name'}</LeadRow>
            </LeadList>
          </Card>
        ) : (
          <>
            <Field
              label="Your full name"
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
              job="Let the reviewer sign the review by drawing with a finger, a pen or a mouse."
              why="No component takes freehand drawing, and a typed Field can't hold a drawn signature."
              className="x-signature"
            >
              <p className="x-signature__label" id="signature-label">
                Your signature
              </p>
              <canvas
                ref={canvasRef}
                className="x-signature__canvas"
                role="img"
                aria-labelledby="signature-label"
                aria-describedby="signature-state"
                onPointerDown={startDrawing}
                onPointerMove={draw}
                onPointerUp={stopDrawing}
                onPointerCancel={stopDrawing}
              />
              <p className="x-signature__hint" id="signature-state">
                {signed ? 'Signature drawn.' : 'Draw in the box with a finger, a pen or a mouse.'}
              </p>
              {signatureError ? (
                <p className="x-signature__error" role="alert">
                  {signatureError}
                </p>
              ) : null}
              <div>
                <Button kind="quiet" onClick={clearSignature} disabled={!signed}>
                  Clear the signature
                </Button>
              </div>
            </NewPart>

            <Checkbox
              label="I can't draw. Use my typed name as my signature."
              checked={typedSignature}
              onChange={(event) => {
                setTypedSignature(event.target.checked);
                if (signatureError) setSignatureError('');
              }}
            />

            <div>
              <Button kind="primary" onClick={askToClose}>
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
        title="Close the incident for logs-export-2023?"
        confirmLabel="Close the incident"
        onConfirm={closeIncident}
        onCancel={() => setAsking(false)}
      >
        The review is locked with severity {severityLabel(severity)}
        {rating ? `, a rating of ${rating} of 5` : ', no rating'} and your signature as {name.trim()}. A closed incident
        can't be reopened or edited. This can't be undone.
      </ConfirmSheet>

      <StatusSheet open={done} onClose={() => setDone(false)} tone="success" title="Incident closed">
        The review of logs-export-2023 is signed off by {name.trim()} with severity {severityLabel(severity)}.
      </StatusSheet>
    </Page>
  );
}
