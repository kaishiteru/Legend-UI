// The playground on each component page: a live preview, the code for it, and controls built from
// the component's manifest. A variant prop becomes radio buttons or a Select, a boolean becomes a Toggle.
import { useId, useState, type ReactNode } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  ChatMessage,
  Checkbox,
  DitherBackdrop,
  GlowBackdrop,
  PathBackdrop,
  Divider,
  Field,
  Hero,
  LinkButton,
  Note,
  Radio,
  RadioGroup,
  Segments,
  Select,
  Sheet,
  Slider,
  StatusTile,
  Steps,
  Tag,
  Toast,
  Toggle,
  Tooltip,
} from '@legend-ui/react';
import type { Manifest } from './data';
import { exampleFor } from './examples';

type Value = string | boolean;
type Values = Record<string, Value>;

interface Definition {
  /** The props that get a control, with their starting values. */
  props: Values;
  /** The preview fills the width: for fields, notes and other block-level components. */
  block?: boolean;
  /** Text between the tags in the generated code. */
  children?: string;
  render: (props: Record<string, any>) => ReactNode;
}

function SheetPreview(props: Record<string, any>) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Button onClick={() => setOpen(true)}>Open sheet</Button>
      <Sheet open={open} onClose={() => setOpen(false)} title="vol-0a31f2" placement={props.placement}>
        <p>EBS volume in eu-west-1. Unattached for 41 days.</p>
      </Sheet>
    </div>
  );
}

function ToastPreview(props: Record<string, any>) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Button onClick={() => setOpen(true)}>Archive vol-0a31f2</Button>
      <Toast open={open} placement={props.placement} persist={props.persist} onDismiss={() => setOpen(false)} onUndo={() => setOpen(false)}>
        vol-0a31f2 archived
      </Toast>
    </div>
  );
}

function SliderPreview(props: Record<string, any>) {
  const [value, setValue] = useState(30);
  return (
    <Slider label={props.label || 'Label'} kind={props.kind} unit={props.unit} disabled={props.disabled} min={1} max={90} value={value} onChange={setValue} />
  );
}

const definitions: Record<string, Definition> = {
  Slider: {
    block: true,
    props: { label: 'Snooze for', kind: 'plain', unit: ' days', disabled: false },
    render: (props) => <SliderPreview {...props} />,
  },
  ChatMessage: {
    block: true,
    props: { kind: 'ai', name: 'Assistant', time: '09:14', pending: false },
    children: 'Dana Okafor created vol-0a31f2 on 3 March.',
    render: (props) => (
      <ChatMessage
        kind={props.kind}
        name={props.name || 'Assistant'}
        time={props.time}
        pending={props.pending}
        sources={props.kind === 'ai' ? [{ label: 'CloudTrail, 3 March' }] : undefined}
      >
        Dana Okafor created vol-0a31f2 on 3 March.
      </ChatMessage>
    ),
  },
  Button: {
    props: { kind: 'primary', size: 'md', loading: false, disabled: false },
    children: 'Confirm owner',
    render: (props) => <Button {...props}>Confirm owner</Button>,
  },
  LinkButton: {
    props: { kind: 'secondary', size: 'md' },
    children: 'Open resource',
    render: (props) => (
      <LinkButton href="#/components/link-button" {...props}>
        Open resource
      </LinkButton>
    ),
  },
  Hero: {
    block: true,
    props: { eyebrow: 'Terra One', title: 'Every resource gets an owner', lede: 'Find who owns each unmanaged cloud resource, with the evidence to prove it.' },
    render: (props) => (
      <Hero
        eyebrow={props.eyebrow}
        title={props.title || 'Title'}
        lede={props.lede}
        actions={
          <>
            <LinkButton href="#/components/hero" kind="primary">
              Start a scan
            </LinkButton>
            <LinkButton href="#/components/hero">Talk to us</LinkButton>
          </>
        }
      />
    ),
  },
  DitherBackdrop: {
    block: true,
    props: { pattern: 'spiral', animate: true },
    render: (props) => (
      <div className="docs-backdrop-demo">
        <DitherBackdrop pattern={props.pattern} animate={props.animate} />
      </div>
    ),
  },
  PathBackdrop: {
    block: true,
    props: { pattern: 'flow' },
    render: (props) => (
      <div className="docs-backdrop-demo docs-backdrop-demo--sample">
        <PathBackdrop pattern={props.pattern} center={[0.3, 0.5]} />
        <p className="docs-backdrop-demo__title">Every resource gets an owner</p>
      </div>
    ),
  },
  GlowBackdrop: {
    block: true,
    props: {},
    render: () => (
      <div className="docs-backdrop-demo docs-backdrop-demo--sample">
        <GlowBackdrop />
        <p className="docs-backdrop-demo__title">Every resource gets an owner</p>
      </div>
    ),
  },
  Badge: { props: { tone: 'critical', size: 'md' }, children: 'Public', render: (props) => <Badge {...props}>Public</Badge> },
  Tag: { props: {}, children: 'eu-west-1', render: () => <Tag>eu-west-1</Tag> },
  Avatar: {
    props: { name: 'Dana Okafor', size: 'md', standalone: true },
    render: (props) => <Avatar name={props.name || 'Dana Okafor'} size={props.size} standalone={props.standalone} />,
  },
  Note: {
    block: true,
    props: { tone: 'caution', title: 'This bucket has had no owner for 90 days' },
    children: 'It will be listed in the next cost review.',
    render: (props) => (
      <Note tone={props.tone} title={props.title || 'Title'}>
        It will be listed in the next cost review.
      </Note>
    ),
  },
  StatusTile: {
    props: { label: 'db-07', tone: 'caution' },
    children: '07',
    render: (props) => (
      <StatusTile label={props.label || 'db-07'} tone={props.tone}>
        07
      </StatusTile>
    ),
  },
  Checkbox: {
    props: { label: 'Select vol-0a31f2', hideLabel: false, indeterminate: false, disabled: false },
    render: (props) => (
      <Checkbox label={props.label || 'Label'} hideLabel={props.hideLabel} indeterminate={props.indeterminate} disabled={props.disabled} />
    ),
  },
  Toggle: {
    props: { label: 'Notify me when an owner answers', hideLabel: false, disabled: false },
    render: (props) => <Toggle label={props.label || 'Label'} hideLabel={props.hideLabel} disabled={props.disabled} />,
  },
  Divider: {
    block: true,
    props: { kind: 'slashed', orientation: 'horizontal' },
    render: (props) => (
      <div className={props.orientation === 'vertical' ? 'docs-row' : 'docs-stack'}>
        <span>eu-west-1</span>
        <Divider kind={props.kind} orientation={props.orientation} />
        <span>$412 a month</span>
      </div>
    ),
  },
  Toast: {
    props: { placement: 'bottom', persist: true },
    children: 'vol-0a31f2 archived',
    render: (props) => <ToastPreview {...props} />,
  },
  Steps: {
    block: true,
    props: { orientation: 'horizontal' },
    render: (props) => (
      <Steps
        label="Claim an unowned resource"
        orientation={props.orientation}
        current={1}
        steps={[
          { label: 'Find', description: 'A scan finds the resource' },
          { label: 'Suggest', description: 'AI ranks likely owners' },
          { label: 'Confirm', description: 'A person confirms the owner' },
        ]}
      />
    ),
  },
  Tooltip: {
    props: { content: 'Two of three clues point to the same person.', placement: 'bottom', align: 'start' },
    children: '<Button kind="quiet">Medium confidence</Button>',
    render: (props) => (
      <div className="docs-row docs-row--tall">
        <Tooltip content={props.content || 'Explanation'} placement={props.placement} align={props.align}>
          <Button kind="quiet">Medium confidence</Button>
        </Tooltip>
      </div>
    ),
  },
  Sheet: {
    props: { placement: 'side' },
    render: (props) => <SheetPreview {...props} />,
  },
  Field: {
    block: true,
    props: { label: "Owner's email", hideLabel: false, hint: 'We send one message asking them to confirm.', error: '' },
    render: (props) => <Field label={props.label || 'Label'} hideLabel={props.hideLabel} hint={props.hint} error={props.error} />,
  },
};

/** JSX for the current control values, leaving out anything at its default. */
function codeFor(manifest: Manifest, definition: Definition, values: Values): string {
  const attributes = Object.entries(values).flatMap(([name, value]) => {
    const fallback = manifest.props.find((prop) => prop.name === name)?.default;
    if (value === '' || String(value) === fallback || (value === false && fallback === undefined)) return [];
    if (typeof value === 'boolean') return [value ? name : `${name}={false}`];
    return [`${name}="${value}"`];
  });
  const open = `<${manifest.name}${attributes.length ? ` ${attributes.join(' ')}` : ''}`;
  return definition.children ? `${open}>${definition.children}</${manifest.name}>` : `${open} />`;
}

function Control({ name, value, options, onChange }: { name: string; value: Value; options?: string[]; onChange: (value: Value) => void }) {
  if (typeof value === 'boolean') {
    return <Toggle label={name} checked={value} onChange={(event) => onChange(event.target.checked)} />;
  }
  if (options && options.length <= 4) {
    return (
      <RadioGroup label={name} value={value} onChange={onChange} orientation="horizontal">
        {options.map((option) => (
          <Radio key={option} value={option} label={option} />
        ))}
      </RadioGroup>
    );
  }
  if (options) {
    return (
      <Select label={name} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </Select>
    );
  }
  return <Field label={name} value={value} onChange={(event) => onChange(event.target.value)} />;
}

const VIEWS = [
  { value: 'preview', label: 'Preview' },
  { value: 'code', label: 'Code' },
];

export function Playground({ manifest }: { manifest: Manifest }) {
  const definition = definitions[manifest.name];
  const example = exampleFor(manifest.name);
  const [view, setView] = useState('preview');
  const [values, setValues] = useState<Values>(definition?.props ?? {});
  const controls = Object.keys(definition?.props ?? {});
  const controlsId = useId();

  const preview = definition ? definition.render(values) : example?.render({ open: false });
  const code = definition ? codeFor(manifest, definition, values) : manifest.example;

  return (
    <>
      <div>
        <Segments label="Show" options={VIEWS} value={view} onChange={setView} />
      </div>
      <div className="docs-stage docs-stage--framed">
        {view === 'preview' ? (
          <div className={definition && !definition.block ? 'docs-preview docs-preview--inline' : 'docs-preview'}>{preview}</div>
        ) : (
          <pre className="docs-code docs-code--flush docs-scroll" tabIndex={0} role="region" aria-label={`${manifest.name} code`}>
            <code>{code}</code>
          </pre>
        )}
      </div>
      {controls.length > 0 ? (
        <div className="docs-controls" role="group" aria-labelledby={controlsId}>
          <h3 id={controlsId} className="docs-controls__heading">
            Controls
          </h3>
          {controls.map((name) => (
            <Control
              key={name}
              name={name}
              value={values[name]}
              options={manifest.variants[name]}
              onChange={(value) => setValues((now) => ({ ...now, [name]: value }))}
            />
          ))}
        </div>
      ) : null}
    </>
  );
}
