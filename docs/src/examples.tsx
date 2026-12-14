// One working example per component, pattern and proof screen.
// The docs site shows them; the browser checks (checks/browser) run axe, spacing and focus on each one.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Accordion,
  AgentStatus,
  ChatInput,
  ChatMessage,
  ChatSuggestions,
  ChatThread,
  DatePicker,
  FileUpload,
  ImageUpload,
  Kbd,
  Menu,
  OtpInput,
  Pager,
  RunLog,
  Slider,
  TagInput,
  formatBytes,
  toIsoDate,
  BarChart,
  BarList,
  DonutChart,
  FileCard,
  LineChart,
  Metric,
  Sparkline,
  Table,
  AccordionItem,
  AiLabel,
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  CodeBlock,
  ConfirmSheet,
  DitherBackdrop,
  GlowBackdrop,
  PathBackdrop,
  Divider,
  Field,
  Flow,
  Hero,
  LinkButton,
  Notification,
  NotificationList,
  Radio,
  RadioGroup,
  SearchBar,
  Select,
  SideNav,
  Tag,
  Toggle,
  LeadList,
  LeadRow,
  Meter,
  NewPart,
  Note,
  Page,
  PageHead,
  Row,
  RowList,
  Section,
  Segments,
  SelectionBar,
  Sheet,
  SketchPad,
  StatusSheet,
  Steps,
  StatusTile,
  TabPanel,
  Tabs,
  TextArea,
  TileGroup,
  Toast,
  Tooltip,
  TopNav,
  TreeView,
  type TreeNode,
} from '@legend-ui/react';
import { AiContextMenu } from '../../patterns/examples/inputs/AiContextMenu';
import { BatchInput } from '../../patterns/examples/inputs/BatchInput';
import { CommandBarPattern } from '../../patterns/examples/inputs/CommandBarPattern';
import { ContextChips } from '../../patterns/examples/inputs/ContextChips';
import { ContextMentions } from '../../patterns/examples/inputs/ContextMentions';
import { FilePreview } from '../../patterns/examples/inputs/FilePreview';
import { GestureInput } from '../../patterns/examples/inputs/GestureInput';
import { InputModeToggle } from '../../patterns/examples/inputs/InputModeToggle';
import { MagicEdit } from '../../patterns/examples/inputs/MagicEdit';
import { MultimodalInput } from '../../patterns/examples/inputs/MultimodalInput';
import { PersonaSelector } from '../../patterns/examples/inputs/PersonaSelector';
import { PredictiveType } from '../../patterns/examples/inputs/PredictiveType';
import { PromptStarters } from '../../patterns/examples/inputs/PromptStarters';
import { SlashCommands } from '../../patterns/examples/inputs/SlashCommands';
import { SmartAutocomplete } from '../../patterns/examples/inputs/SmartAutocomplete';
import { ToneSliders } from '../../patterns/examples/inputs/ToneSliders';
import { VoiceInput } from '../../patterns/examples/inputs/VoiceInput';
import { ToolSwitching } from '../../patterns/examples/inputs/ToolSwitching';
import { AmbientPresence } from '../../patterns/examples/agents/AmbientPresence';
import { AutonomousMode } from '../../patterns/examples/agents/AutonomousMode';
import { AutonomyBudget } from '../../patterns/examples/agents/AutonomyBudget';
import { AutonomyModes } from '../../patterns/examples/agents/AutonomyModes';
import { BlastRadius } from '../../patterns/examples/agents/BlastRadius';
import { Checkpoints } from '../../patterns/examples/agents/Checkpoints';
import { ConditionalLogic } from '../../patterns/examples/agents/ConditionalLogic';
import { ContextPortability } from '../../patterns/examples/agents/ContextPortability';
import { CostEstimate } from '../../patterns/examples/agents/CostEstimate';
import { ErrorRecovery } from '../../patterns/examples/agents/ErrorRecovery';
import { EscalationThresholds } from '../../patterns/examples/agents/EscalationThresholds';
import { HumanHandoff } from '../../patterns/examples/agents/HumanHandoff';
import { HumanInTheLoop } from '../../patterns/examples/agents/HumanInTheLoop';
import { Marketplace } from '../../patterns/examples/agents/Marketplace';
import { MemoryManagement } from '../../patterns/examples/agents/MemoryManagement';
import { MultiStepForm } from '../../patterns/examples/agents/MultiStepForm';
import { Orchestration } from '../../patterns/examples/agents/Orchestration';
import { PerActionAutonomy } from '../../patterns/examples/agents/PerActionAutonomy';
import { PerformanceMetrics } from '../../patterns/examples/agents/PerformanceMetrics';
import { ReversibilityMarking } from '../../patterns/examples/agents/ReversibilityMarking';
import { SandboxPreview } from '../../patterns/examples/agents/SandboxPreview';
import { ScheduledTasks } from '../../patterns/examples/agents/ScheduledTasks';
import { SelfCorrection } from '../../patterns/examples/agents/SelfCorrection';
import { TimeDelayed } from '../../patterns/examples/agents/TimeDelayed';
import { ToolUse } from '../../patterns/examples/agents/ToolUse';
import { Versioning } from '../../patterns/examples/agents/Versioning';
import { WorkflowBuilder } from '../../patterns/examples/agents/WorkflowBuilder';
import { ChatArtifacts } from '../../patterns/examples/chatbot/ChatArtifacts';
import { ConversationTags } from '../../patterns/examples/chatbot/ConversationTags';
import { ConversationTemplates } from '../../patterns/examples/chatbot/ConversationTemplates';
import { ExportConversation } from '../../patterns/examples/chatbot/ExportConversation';
import { FollowUpChips } from '../../patterns/examples/chatbot/FollowUpChips';
import { HistorySearch } from '../../patterns/examples/chatbot/HistorySearch';
import { InterruptResume } from '../../patterns/examples/chatbot/InterruptResume';
import { MemoryScope } from '../../patterns/examples/chatbot/MemoryScope';
import { MessagePinning } from '../../patterns/examples/chatbot/MessagePinning';
import { RegenerationCarousel } from '../../patterns/examples/chatbot/RegenerationCarousel';
import { RepairContract } from '../../patterns/examples/chatbot/RepairContract';
import { ResponseRefinement } from '../../patterns/examples/chatbot/ResponseRefinement';
import { Streaming } from '../../patterns/examples/chatbot/Streaming';
import { ThreadBranching } from '../../patterns/examples/chatbot/ThreadBranching';
import { AiSuggestion } from '../../patterns/examples/AiSuggestion';
import { ConfirmOrUndo } from '../../patterns/examples/ConfirmOrUndo';
import { EmptyAndDone } from '../../patterns/examples/EmptyAndDone';
import { OwnershipHandoff } from '../../patterns/examples/OwnershipHandoff';
import { PartialFailure } from '../../patterns/examples/PartialFailure';
import { SeverityReview } from '../../patterns/examples/SeverityReview';
import { OwnershipScreen } from './proof/OwnershipScreen';

export interface Example {
  id: string;
  title: string;
  /** Names of the manifests this example demonstrates. */
  components?: string[];
  /** Has a sheet, toast or other layer that the checks should also test while open. */
  overlay?: boolean;
  /** Renders a whole page, including its own main landmark and h1. */
  page?: boolean;
  /** A scripted simulation: it plays on its pattern page and rests in its settled state in the checks. */
  simulated?: boolean;
  render: (options: { open: boolean; play?: boolean }) => ReactNode;
}

function ButtonExample() {
  const [asking, setAsking] = useState(false);
  return (
    <div className="lgd-actions">
      {/* Returns a promise, so the button shows its loading state for a moment. */}
      <Button kind="primary" onClick={() => new Promise((resolve) => setTimeout(resolve, 1500))}>
        Confirm owner
      </Button>
      <Button>Ask someone else</Button>
      <Button kind="quiet">Not now</Button>
      <Button kind="destructive" onClick={() => setAsking(true)}>
        Delete resource
      </Button>
      <Button disabled>Unavailable</Button>
      <Button size="sm">Compact</Button>
      <ConfirmSheet
        open={asking}
        title="Delete vol-0a31f2?"
        confirmLabel="Delete vol-0a31f2"
        onConfirm={() => setAsking(false)}
        onCancel={() => setAsking(false)}
      >
        The volume is removed for good. This can't be undone.
      </ConfirmSheet>
    </div>
  );
}

function RadioExample() {
  const [period, setPeriod] = useState('30');
  return (
    <RadioGroup label="Snooze for" value={period} onChange={setPeriod} hint="The resource comes back to this list afterwards.">
      <Radio value="7" label="7 days" />
      <Radio value="30" label="30 days" />
      <Radio value="90" label="90 days" />
    </RadioGroup>
  );
}

function ToggleExample() {
  const [notify, setNotify] = useState(true);
  return (
    <div className="docs-stack">
      <Toggle label="Notify me when an owner answers" checked={notify} onChange={(event) => setNotify(event.target.checked)} />
      <Toggle label="Weekly summary by email" disabled />
    </div>
  );
}

function SelectExample() {
  const [region, setRegion] = useState('eu-west-1');
  return (
    <div className="docs-stack">
      <Select label="Region" value={region} onChange={(event) => setRegion(event.target.value)} hint="Only regions you can access are listed.">
        <option value="eu-west-1">eu-west-1 (Ireland)</option>
        <option value="eu-central-1">eu-central-1 (Frankfurt)</option>
        <option value="us-east-1">us-east-1 (N. Virginia)</option>
      </Select>
      <Select label="Team" defaultValue="" error="Choose the team that pays for this resource.">
        <option value="" disabled>
          No team
        </option>
        <option value="payments">Payments</option>
        <option value="platform">Platform</option>
      </Select>
    </div>
  );
}

const SEARCHABLE = ['vol-0a31f2', 'logs-export-2023', 'db-replica-7', 'fn-resize-thumbs'];

function SearchBarExample() {
  const [query, setQuery] = useState('vol');
  const found = SEARCHABLE.filter((name) => name.includes(query.trim().toLowerCase()));
  return (
    <div className="docs-stack">
      <SearchBar label="Search resources" value={query} onChange={setQuery} />
      <p role="status">{found.length > 0 ? found.join(', ') : `No resources match "${query}".`}</p>
    </div>
  );
}

function TagExample() {
  const [filters, setFilters] = useState(['eu-west-1', 'Payments']);
  return (
    <div className="docs-stack">
      <div className="docs-row">
        <Tag>EBS volume</Tag>
        <Tag>cost-centre: payments</Tag>
      </div>
      <div className="docs-row">
        {filters.map((filter) => (
          <Tag key={filter} onRemove={() => setFilters(filters.filter((item) => item !== filter))}>
            {filter}
          </Tag>
        ))}
        {filters.length === 0 ? (
          <Button size="sm" onClick={() => setFilters(['eu-west-1', 'Payments'])}>
            Reset filters
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function SheetCenterExample({ open: initial }: { open: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <div>
      <Button onClick={() => setOpen(true)}>Rename resource</Button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Rename vol-0a31f2"
        placement="center"
        footer={
          <>
            <Button kind="primary" onClick={() => setOpen(false)}>
              Save name
            </Button>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
          </>
        }
      >
        <Field label="Name" defaultValue="vol-0a31f2" hint="Letters, numbers and hyphens." />
      </Sheet>
    </div>
  );
}

function ContainedTabsExample() {
  const [tab, setTab] = useState('clues');
  return (
    <Card>
      <Tabs
        id="example-contained"
        kind="contained"
        label="Suggestion"
        items={[
          { value: 'clues', label: 'Clues' },
          { value: 'history', label: 'History' },
        ]}
        value={tab}
        onChange={setTab}
      />
      <TabPanel tabsId="example-contained" value="clues" selected={tab === 'clues'}>
        <p>CloudTrail, git blame and the cost-centre tag all point to Dana Okafor.</p>
      </TabPanel>
      <TabPanel tabsId="example-contained" value="history" selected={tab === 'history'}>
        <p>Suggested today at 09:14. Not confirmed yet.</p>
      </TabPanel>
    </Card>
  );
}

const TREE: ReadonlyArray<TreeNode> = [
  {
    id: 'production',
    label: 'production',
    meta: '38',
    children: [
      {
        id: 'eu-west-1',
        label: 'eu-west-1',
        meta: '24',
        children: [
          { id: 'vol-0a31f2', label: 'vol-0a31f2', meta: '$412' },
          { id: 'db-replica-7', label: 'db-replica-7', meta: '$1,180' },
        ],
      },
      { id: 'us-east-1', label: 'us-east-1', meta: '14', children: [{ id: 'logs-export-2023', label: 'logs-export-2023', meta: '$96' }] },
    ],
  },
  { id: 'staging', label: 'staging', meta: '4', children: [{ id: 'fn-resize-thumbs', label: 'fn-resize-thumbs', meta: '$3' }] },
];

function TreeViewExample() {
  const [selected, setSelected] = useState('vol-0a31f2');
  return (
    <Card flush>
      <TreeView
        label="Resources by account"
        items={TREE}
        selected={selected}
        onSelect={setSelected}
        defaultExpanded={['production', 'eu-west-1']}
      />
    </Card>
  );
}

function NotificationExample() {
  const [items, setItems] = useState(['failed', 'confirmed', 'public']);
  const dismiss = (id: string) => setItems((now) => now.filter((item) => item !== id));
  return (
    <Card flush>
      {items.length === 0 ? (
        <div className="docs-harness">
          <p>Nothing new.</p>
          <div>
            <Button size="sm" onClick={() => setItems(['failed', 'confirmed', 'public'])}>
              Show them again
            </Button>
          </div>
        </div>
      ) : (
        <NotificationList label="Notifications">
          {items.includes('failed') ? (
            <Notification
              tone="critical"
              title="3 owners were not notified"
              time="09:14"
              unread
              action={<Button size="sm">Try again</Button>}
              onDismiss={() => dismiss('failed')}
            >
              Slack did not answer. The other 9 messages were sent.
            </Notification>
          ) : null}
          {items.includes('confirmed') ? (
            <Notification title="Dana Okafor confirmed vol-0a31f2" time="2 min ago" unread onDismiss={() => dismiss('confirmed')} />
          ) : null}
          {items.includes('public') ? (
            <Notification tone="caution" title="logs-export-2023 is still public" time="Yesterday" onDismiss={() => dismiss('public')}>
              Lee Tanaka owns it now. Ask them to make it private.
            </Notification>
          ) : null}
        </NotificationList>
      )}
    </Card>
  );
}

function StatusSheetExample({ open: initial }: { open: boolean }) {
  const [open, setOpen] = useState(initial);
  const [failed, setFailed] = useState(false);
  return (
    <div className="lgd-actions">
      <Button
        onClick={() => {
          setFailed(false);
          setOpen(true);
        }}
      >
        Finish review
      </Button>
      <Button
        onClick={() => {
          setFailed(true);
          setOpen(true);
        }}
      >
        Run a failing import
      </Button>
      <StatusSheet open={open && !failed} onClose={() => setOpen(false)} tone="success" title="All 42 resources have an owner">
        <p>The review is complete. Each owner was told by email.</p>
      </StatusSheet>
      <StatusSheet
        open={open && failed}
        onClose={() => setOpen(false)}
        tone="critical"
        title="Import failed for 3 accounts"
        closeLabel="Close"
        action={
          <Button kind="primary" onClick={() => setOpen(false)}>
            Try again
          </Button>
        }
      >
        <p>The other 9 accounts imported. The 3 that failed have expired credentials; renew them and try again.</p>
      </StatusSheet>
    </div>
  );
}

const RESOURCES = [
  { id: 'vol-0a31f2', name: 'vol-0a31f2', kind: 'EBS volume', region: 'eu-west-1', cost: 412, age: 41 },
  { id: 'db-replica-7', name: 'db-replica-7', kind: 'RDS instance', region: 'eu-west-1', cost: 1180, age: 12 },
  { id: 'logs-export-2023', name: 'logs-export-2023', kind: 'S3 bucket', region: 'us-east-1', cost: 96, age: 203 },
  { id: 'fn-resize-thumbs', name: 'fn-resize-thumbs', kind: 'Lambda function', region: 'eu-west-1', cost: 3, age: 422 },
];

function TableExample() {
  const [picked, setPicked] = useState<string[]>([]);
  return (
    <div className="docs-stack">
      <Table
        label="Unowned resources"
        defaultSort={{ key: 'cost', direction: 'descending' }}
        selected={picked}
        onSelectedChange={setPicked}
        columns={[
          { key: 'name', label: 'Name', sortable: true },
          { key: 'kind', label: 'Type' },
          { key: 'region', label: 'Region', sortable: true },
          { key: 'cost', label: 'Cost a month ($)', numeric: true, sortable: true, render: (row) => row.cost.toLocaleString() },
          { key: 'age', label: 'Unowned for (days)', numeric: true, sortable: true },
        ]}
        rows={RESOURCES}
      />
      <SelectionBar count={picked.length} onClear={() => setPicked([])}>
        <Button kind="primary">Ask suggested owners</Button>
      </SelectionBar>
    </div>
  );
}

function SegmentsExample() {
  const [scope, setScope] = useState('all');
  return (
    <div>
      <Segments
        label="Show"
        options={[
          { value: 'all', label: 'All' },
          { value: 'mine', label: 'Mine' },
          { value: 'unowned', label: 'Unowned' },
        ]}
        value={scope}
        onChange={setScope}
      />
    </div>
  );
}

function TabsExample() {
  const [tab, setTab] = useState('evidence');
  return (
    <>
      <Tabs
        id="example-resource"
        label="Resource"
        items={[
          { value: 'evidence', label: 'Evidence' },
          { value: 'history', label: 'History' },
          { value: 'cost', label: 'Cost' },
        ]}
        value={tab}
        onChange={setTab}
      />
      <TabPanel tabsId="example-resource" value="evidence" selected={tab === 'evidence'}>
        <p>Three clues point to Dana Okafor.</p>
      </TabPanel>
      <TabPanel tabsId="example-resource" value="history" selected={tab === 'history'}>
        <p>Created on 3 March. Unattached for 41 days.</p>
      </TabPanel>
      <TabPanel tabsId="example-resource" value="cost" selected={tab === 'cost'}>
        <p className="lgd-tabular">$412 a month</p>
      </TabPanel>
    </>
  );
}

function SheetExample({ open: initial }: { open: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <div>
      <Button onClick={() => setOpen(true)}>Open vol-0a31f2</Button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="vol-0a31f2"
        footer={
          <>
            <Button kind="primary" onClick={() => setOpen(false)}>
              Confirm owner
            </Button>
            <Button onClick={() => setOpen(false)}>Not now</Button>
          </>
        }
      >
        <Card flush>
          <LeadList>
            <LeadRow lead="Type">EBS volume in eu-west-1</LeadRow>
            <LeadRow lead="Cost">$412 a month</LeadRow>
          </LeadList>
        </Card>
      </Sheet>
    </div>
  );
}

function ToastExample({ open: initial }: { open: boolean }) {
  const [open, setOpen] = useState(initial);
  const [archived, setArchived] = useState(initial);
  return (
    <div className="lgd-actions">
      <Button
        disabled={archived}
        onClick={() => {
          setArchived(true);
          setOpen(true);
        }}
      >
        Archive vol-0a31f2
      </Button>
      <Toast open={open} onDismiss={() => setOpen(false)} onUndo={() => setArchived(false)}>
        vol-0a31f2 archived
      </Toast>
    </div>
  );
}

function ConfirmSheetExample({ open: initial }: { open: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <div>
      <Button kind="destructive" onClick={() => setOpen(true)}>
        Delete 2 resources
      </Button>
      <ConfirmSheet
        open={open}
        title="Delete 2 resources?"
        confirmLabel="Delete 2 resources"
        onConfirm={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      >
        The volumes and their snapshots are removed for good. This can't be undone.
      </ConfirmSheet>
    </div>
  );
}

function CheckboxExample() {
  const [picked, setPicked] = useState([true, false]);
  const all = picked.every(Boolean);
  return (
    <div className="docs-stack">
      <Checkbox
        label="Select all resources"
        checked={all}
        indeterminate={!all && picked.some(Boolean)}
        onChange={() => setPicked(all ? [false, false] : [true, true])}
      />
      <Checkbox label="vol-0a31f2" checked={picked[0]} onChange={() => setPicked([!picked[0], picked[1]])} />
      <Checkbox label="db-replica-7" checked={picked[1]} onChange={() => setPicked([picked[0], !picked[1]])} />
    </div>
  );
}

function SelectionBarExample() {
  const [count, setCount] = useState(2);
  const [toast, setToast] = useState(false);
  return (
    <>
      {count === 0 ? (
        <div>
          <Button onClick={() => setCount(2)}>Select 2 resources</Button>
        </div>
      ) : null}
      <SelectionBar
        count={count}
        onClear={() => setCount(0)}
        otherActions={
          <Button
            onClick={() => {
              setCount(0);
              setToast(true);
            }}
          >
            Snooze for 30 days
          </Button>
        }
      >
        <Button kind="primary">Ask suggested owners</Button>
      </SelectionBar>
      <Toast open={toast} onDismiss={() => setToast(false)} onUndo={() => setCount(2)}>
        2 resources snoozed for 30 days
      </Toast>
    </>
  );
}

function PagerExample() {
  const [page, setPage] = useState(2);
  return (
    <div className="docs-stack">
      <div>
        <Pager label="Answer" page={page} count={3} onChange={setPage} />
      </div>
      <p>Answer {page} of 3 is shown.</p>
    </div>
  );
}

/** For the checks: with `open`, presses the menu's button once, so the open list is tested too. */
function MenuExample({ open }: { open: boolean }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [tool, setTool] = useState('ask');
  const [added, setAdded] = useState('Nothing added yet.');
  useEffect(() => {
    if (open) wrapper.current?.querySelector<HTMLButtonElement>('.lgd-menu__trigger')?.click();
  }, [open]);
  return (
    <div ref={wrapper} className="docs-stack">
      <div className="docs-row">
        <Menu
          label="Tool"
          value={tool}
          onPick={setTool}
          items={[
            { id: 'ask', label: 'Ask', detail: 'Answers from what Terra One already knows.' },
            { id: 'scan', label: 'Scan resources', detail: 'Runs a new scan first. Takes about a minute.' },
            { id: 'web', label: 'Search the web', detail: 'Your question is sent to a search engine.' },
          ]}
        />
        <Menu
          label="Add context"
          kind="quiet"
          onPick={(id) => setAdded(`Added: ${id}.`)}
          items={[
            { id: 'vol-0a31f2', label: 'vol-0a31f2' },
            { id: 'CloudTrail', label: 'CloudTrail, last 30 days' },
            { id: 'other chats', label: 'My other chats', detail: 'Not available: chats are never shared.', disabled: true },
          ]}
        />
      </div>
      <p role="status">{added}</p>
    </div>
  );
}

function SliderExample() {
  const [days, setDays] = useState(30);
  const [rate, setRate] = useState(25);
  return (
    <div className="docs-stack">
      <Slider label="Snooze for" unit=" days" min={1} max={90} value={days} onChange={setDays} hint="The resource comes back to this list afterwards." />
      <Slider kind="contained" label="Sample rate" unit="%" step={5} value={rate} onChange={setRate} />
    </div>
  );
}

const REGIONS = /^[a-z]{2}-[a-z]+-\d$/;

function TagInputExample() {
  const [regions, setRegions] = useState(['eu-west-1', 'us-east-1']);
  return (
    <TagInput
      label="Regions to scan"
      value={regions}
      onChange={setRegions}
      max={5}
      placeholder="eu-central-1"
      validate={(tag) => (REGIONS.test(tag) ? undefined : `${tag} is not a region code. Use the form eu-west-1.`)}
      hint="Press Enter or type a comma after each region. Up to 5."
    />
  );
}

function OtpInputExample() {
  const [code, setCode] = useState('');
  const [checked, setChecked] = useState<'right' | 'wrong' | null>(null);
  return (
    <div className="docs-stack">
      <OtpInput
        label="Verification code"
        value={code}
        onChange={(next) => {
          setCode(next);
          setChecked(null);
        }}
        onComplete={(full) => setChecked(full === '123456' ? 'right' : 'wrong')}
        hint="Sent to d.okafor@example.com. Try 123456."
        error={checked === 'wrong' ? 'That code is not right. Check the latest email and try again.' : undefined}
      />
      {checked === 'right' ? <p role="status">Code accepted.</p> : null}
    </div>
  );
}

function DatePickerExample() {
  const today = new Date();
  const [until, setUntil] = useState(toIsoDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7)));
  return (
    <div className="docs-stack">
      <DatePicker
        label="Snooze until"
        value={until}
        onChange={setUntil}
        min={toIsoDate(today)}
        hint="The resource comes back to this list on that day."
      />
      <DatePicker label="Report from" value="" onChange={() => {}} />
    </div>
  );
}

/** For the checks: with `open`, presses the first DatePicker's button once, so its calendar is tested too. */
function DatePickerOpen({ open }: { open: boolean }) {
  const wrapper = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) wrapper.current?.querySelector<HTMLButtonElement>('.lgd-date-picker__trigger')?.click();
  }, [open]);
  return (
    <div ref={wrapper}>
      <DatePickerExample />
    </div>
  );
}

function FileUploadExample() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <FileUpload
      label="Evidence"
      accept=".csv,.json,.tf,.txt"
      maxSize={10 * 1024 * 1024}
      onFiles={(added) => setFiles((now) => [...now, ...added.filter((file) => !now.some((item) => item.name === file.name))])}
      hint="CSV, JSON, Terraform or text, up to 10 MB each."
    >
      {files.map((file) => (
        <FileCard
          key={file.name}
          name={file.name}
          size={formatBytes(file.size)}
          meta="Not uploaded yet"
          action={
            <Button size="sm" onClick={() => setFiles((now) => now.filter((item) => item !== file))}>
              Remove
            </Button>
          }
        />
      ))}
    </FileUpload>
  );
}

function ImageUploadExample() {
  const [logo, setLogo] = useState<File | string | null>(null);
  return <ImageUpload label="Team logo" value={logo} onChange={setLogo} maxSize={2 * 1024 * 1024} hint="PNG or JPEG, square, up to 2 MB." />;
}

function ChatExample() {
  const [draft, setDraft] = useState('');
  const [asked, setAsked] = useState<string[]>([]);
  return (
    <Card>
      <ChatThread label="Ask about vol-0a31f2">
        <ChatMessage name="Priya Raman" time="09:14">
          Who created vol-0a31f2, and is anyone still using it?
        </ChatMessage>
        <ChatMessage
          kind="ai"
          name="Assistant"
          time="09:14"
          sources={[
            { label: 'CloudTrail, 3 March', href: '#/components/chat-message' },
            { label: 'Git blame, main.tf', href: '#/components/chat-message' },
          ]}
        >
          <p>Dana Okafor created it on 3 March from the payments Terraform module.</p>
          <p>It has been unattached for 41 days, so nothing reads from it now. Confirm Dana as owner from the resource page.</p>
        </ChatMessage>
        {asked.map((question, index) => (
          <ChatMessage key={index} name="Priya Raman" time="Now">
            {question}
          </ChatMessage>
        ))}
        {asked.length > 0 ? <ChatMessage kind="ai" name="Assistant" pending /> : null}
      </ChatThread>
      <ChatInput
        label="Ask about vol-0a31f2"
        value={draft}
        onChange={setDraft}
        busy={asked.length > 0}
        onStop={() => setAsked([])}
        onSend={(text) => {
          setAsked((now) => [...now, text]);
          setDraft('');
        }}
        hint="The assistant sees this resource's evidence. It can be wrong; check its sources."
      />
    </Card>
  );
}

// A longer conversation in a thread that scrolls. It opens part-way up, so the edge above the input shows that
// more messages wait below.
const LONG_CHAT: ReadonlyArray<{ ai?: boolean; time: string; text: string }> = [
  { time: '09:14', text: 'Who created vol-0a31f2, and is anyone still using it?' },
  { ai: true, time: '09:14', text: 'Dana Okafor created it on 3 March from the payments Terraform module. It has been unattached for 41 days.' },
  { time: '09:16', text: 'What does it cost us each month?' },
  { ai: true, time: '09:16', text: 'About $48 a month: 500 GB of gp3 storage in us-east-1, with no snapshots.' },
  { time: '09:17', text: 'Is there a snapshot we could restore from if we delete it?' },
  { ai: true, time: '09:17', text: 'No. The last snapshot was deleted on 12 April, so deleting the volume cannot be undone.' },
  { time: '09:19', text: 'Who should confirm before it goes?' },
  { ai: true, time: '09:19', text: 'Dana Okafor, as the likely owner. Confirm Dana as owner from the resource page, then ask Dana to approve.' },
];

function ChatScrollExample() {
  const [draft, setDraft] = useState('');
  const [asked, setAsked] = useState<string[]>([]);
  const card = useRef<HTMLDivElement>(null);
  // Once the fonts have settled the layout, go back to the first message, so the edge shows without scrolling.
  useEffect(() => {
    let live = true;
    void document.fonts.ready.then(() =>
      requestAnimationFrame(() => {
        if (live) card.current?.querySelector('[role="log"]')?.scrollTo({ top: 0 });
      }),
    );
    return () => {
      live = false;
    };
  }, []);
  return (
    <div ref={card}>
      <Card>
        <ChatThread label="Ask about vol-0a31f2, a longer conversation" scroll>
          {LONG_CHAT.map((message) =>
            message.ai ? (
              <ChatMessage key={message.time + message.text} kind="ai" name="Assistant" time={message.time} sources={[{ label: 'CloudTrail, 3 March' }]}>
                {message.text}
              </ChatMessage>
            ) : (
              <ChatMessage key={message.time + message.text} name="Priya Raman" time={message.time}>
                {message.text}
              </ChatMessage>
            ),
          )}
          {asked.map((question, index) => (
            <ChatMessage key={index} name="Priya Raman" time="Now">
              {question}
            </ChatMessage>
          ))}
        </ChatThread>
        <ChatInput
          label="Ask about vol-0a31f2, a longer conversation"
          value={draft}
          onChange={setDraft}
          onSend={(text) => {
            setAsked((now) => [...now, text]);
            setDraft('');
          }}
          hint="Scroll the conversation: the edge above this box shows while more messages wait below."
        />
      </Card>
    </div>
  );
}

// A bucket policy before and after the fix. Line 3 is the one that changed.
const POLICY_BEFORE = `{
  "Effect": "Allow",
  "Principal": "*",
  "Action": "s3:GetObject"
}`;
const POLICY_AFTER = `{
  "Effect": "Allow",
  "Principal": { "AWS": "arn:aws:iam::123456789012:role/logs-reader" },
  "Action": "s3:GetObject"
}`;

export const examples: Example[] = [
  { id: 'button', title: 'Button', components: ['Button'], render: () => <ButtonExample /> },
  {
    id: 'link-button',
    title: 'LinkButton',
    components: ['LinkButton'],
    render: () => (
      <div className="lgd-actions">
        <LinkButton href="#/components/button" kind="primary">
          Open resource
        </LinkButton>
        <LinkButton href="#/components/button">View in console</LinkButton>
        <LinkButton href="#/components/button" kind="quiet" size="sm">
          Read the docs
        </LinkButton>
      </div>
    ),
  },
  {
    id: 'button-group',
    title: 'ButtonGroup',
    components: ['ButtonGroup'],
    render: () => (
      <div className="docs-stack">
        <div>
          <ButtonGroup label="Page">
            <Button>Previous</Button>
            <Button>Next</Button>
          </ButtonGroup>
        </div>
        <div>
          <ButtonGroup label="Zoom">
            <Button size="sm">1 day</Button>
            <Button size="sm">7 days</Button>
            <Button size="sm">30 days</Button>
          </ButtonGroup>
        </div>
      </div>
    ),
  },
  {
    id: 'accordion',
    title: 'Accordion and AccordionItem',
    components: ['Accordion', 'AccordionItem'],
    render: () => (
      <Card flush>
        <Accordion singleOpen defaultOpenItems={['how']}>
          <AccordionItem id="how" title="How was this owner suggested?">
            <p>Three clues point to Dana Okafor: CloudTrail, git blame and the cost-centre tag.</p>
          </AccordionItem>
          <AccordionItem id="wrong" title="What if the suggestion is wrong?">
            <p>Pick someone else. Nothing changes until you confirm.</p>
          </AccordionItem>
          <AccordionItem id="locked" title="Who can change the owner later?" disabled>
            <p>Anyone in the owning team.</p>
          </AccordionItem>
        </Accordion>
      </Card>
    ),
  },
  { id: 'radio', title: 'RadioGroup and Radio', components: ['RadioGroup', 'Radio'], render: () => <RadioExample /> },
  { id: 'toggle', title: 'Toggle', components: ['Toggle'], render: () => <ToggleExample /> },
  { id: 'select', title: 'Select', components: ['Select'], render: () => <SelectExample /> },
  { id: 'search-bar', title: 'SearchBar', components: ['SearchBar'], render: () => <SearchBarExample /> },
  { id: 'tag', title: 'Tag', components: ['Tag'], render: () => <TagExample /> },
  {
    id: 'agent-status',
    title: 'AgentStatus',
    components: ['AgentStatus'],
    render: () => (
      <div className="docs-stack">
        <AgentStatus label="Ops agent" state="working" stateLabel="Working without asking" action={<Button size="sm">Stop</Button>}>
          Asking the owners of unowned resources. 12 of 42 done. It will not ask before each one.
        </AgentStatus>
        <AgentStatus label="Ops agent" state="waiting" action={<Button size="sm">Review</Button>}>
          Waiting for you to approve a message to Dana Okafor.
        </AgentStatus>
        <div>
          <AgentStatus size="sm" label="Ops agent" state="idle">
            Not running. Its last run finished at 09:40.
          </AgentStatus>
        </div>
      </div>
    ),
  },
  {
    id: 'flow',
    title: 'Flow',
    components: ['Flow'],
    render: () => (
      <Flow
        label="Deal with a long-unowned resource"
        nodes={[
          { id: 'trigger', kind: 'trigger', label: 'A resource has had no owner for 30 days' },
          {
            id: 'cost',
            kind: 'condition',
            label: 'Does it cost more than $100 a month?',
            branches: [
              { label: 'Yes', nodes: [{ id: 'ask', label: 'Ask the suggested owner', tool: 'Slack' }] },
              { label: 'No', nodes: [{ id: 'archive', label: 'Archive it', detail: 'Can be restored for 30 days.' }] },
            ],
          },
        ]}
      />
    ),
  },
  {
    id: 'run-log',
    title: 'RunLog',
    components: ['RunLog'],
    render: () => (
      <Card>
        <RunLog
          label="Claim vol-0a31f2"
          steps={[
            { id: 'find', label: 'Find who created it', state: 'done', tool: 'CloudTrail', input: 'resource = vol-0a31f2', output: 'd.okafor, 3 March' },
            { id: 'draft', label: 'Draft a note asking her to confirm', state: 'now' },
            { id: 'send', label: 'Send the note to Dana Okafor', state: 'approval', action: <Button size="sm">Approve</Button> },
            { id: 'record', label: 'Record that she was asked', state: 'next' },
          ]}
        />
      </Card>
    ),
  },
  { id: 'menu', title: 'Menu', components: ['Menu'], overlay: true, render: ({ open }) => <MenuExample open={open} /> },
  {
    id: 'kbd',
    title: 'Kbd',
    components: ['Kbd'],
    render: () => (
      <div className="docs-stack">
        <p>
          Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> to search, or <Kbd>Tab</Kbd> to accept a suggestion.
        </p>
      </div>
    ),
  },
  { id: 'pager', title: 'Pager', components: ['Pager'], render: () => <PagerExample /> },
  {
    id: 'sketch-pad',
    title: 'SketchPad',
    components: ['SketchPad'],
    render: () => (
      <SketchPad
        label="Signature"
        hint="Sign with a finger, a pen or the mouse."
        alternative={<Checkbox label="Use my typed name as my signature" />}
      />
    ),
  },
  { id: 'slider', title: 'Slider', components: ['Slider'], render: () => <SliderExample /> },
  { id: 'tag-input', title: 'TagInput', components: ['TagInput'], render: () => <TagInputExample /> },
  { id: 'otp-input', title: 'OtpInput', components: ['OtpInput'], render: () => <OtpInputExample /> },
  { id: 'date-picker', title: 'DatePicker', components: ['DatePicker'], overlay: true, render: ({ open }) => <DatePickerOpen open={open} /> },
  { id: 'file-upload', title: 'FileUpload', components: ['FileUpload'], render: () => <FileUploadExample /> },
  { id: 'image-upload', title: 'ImageUpload', components: ['ImageUpload'], render: () => <ImageUploadExample /> },
  { id: 'chat', title: 'ChatThread, ChatMessage and ChatInput', components: ['ChatThread', 'ChatMessage', 'ChatInput'], render: () => <ChatExample /> },
  {
    id: 'chat-scroll',
    title: 'A long conversation that scrolls above the ChatInput',
    components: ['ChatInput', 'ChatThread'],
    render: () => <ChatScrollExample />,
  },
  {
    id: 'chat-suggestions',
    title: 'ChatSuggestions',
    components: ['ChatSuggestions'],
    render: () => (
      <ChatSuggestions
        label="Ask next"
        items={['Who most likely owns db-replica-7?', 'Which one should I look at first?', 'List them by how long they have been unowned.']}
        onPick={() => {}}
      />
    ),
  },
  {
    id: 'divider',
    title: 'Divider',
    components: ['Divider'],
    render: () => (
      <Card>
        <p>Owner: Dana Okafor</p>
        <Divider />
        <div className="docs-row">
          <span>eu-west-1</span>
          <Divider orientation="vertical" />
          <span className="lgd-tabular">$412 a month</span>
        </div>
        <Divider kind="slashed" />
        <p>Scan finished at 09:14. 4 resources need an owner.</p>
        <div className="docs-row">
          <span>eu-west-1</span>
          <Divider kind="slashed" orientation="vertical" />
          <span className="lgd-tabular">$412 a month</span>
        </div>
      </Card>
    ),
  },
  {
    id: 'breadcrumbs',
    title: 'Breadcrumbs',
    components: ['Breadcrumbs'],
    render: () => (
      <div className="docs-stack">
        <Breadcrumbs
          items={[
            { label: 'Resources', href: '#/components/breadcrumbs' },
            { label: 'eu-west-1', href: '#/components/breadcrumbs' },
            { label: 'vol-0a31f2' },
          ]}
        />
        <Breadcrumbs
          label="Breadcrumb, folded"
          items={[
            { label: 'Accounts', href: '#/components/breadcrumbs' },
            { label: 'Payments', href: '#/components/breadcrumbs' },
            { label: 'Production', href: '#/components/breadcrumbs' },
            { label: 'eu-west-1', href: '#/components/breadcrumbs' },
            { label: 'Volumes', href: '#/components/breadcrumbs' },
            { label: 'vol-0a31f2' },
          ]}
        />
      </div>
    ),
  },
  {
    id: 'side-nav',
    title: 'SideNav',
    components: ['SideNav'],
    render: () => (
      <SideNav
        label="Example app"
        current="#/components/side-nav"
        sections={[
          { items: [{ label: 'Overview', href: '#/getting-started' }] },
          {
            heading: 'Inventory',
            items: [
              { label: 'Resources', href: '#/components/side-nav' },
              { label: 'Owners', href: '#/components/avatar' },
              { label: 'Cost', href: '#/components/meter' },
            ],
          },
        ]}
      />
    ),
  },
  {
    id: 'sheet-center',
    title: 'Sheet, centred',
    overlay: true,
    render: ({ open }) => <SheetCenterExample open={open} />,
  },
  {
    id: 'badge',
    title: 'Badge',
    components: ['Badge'],
    render: () => (
      <div className="docs-row">
        <Badge tone="critical">Public</Badge>
        <Badge tone="caution">Needs a look</Badge>
        <Badge tone="success">Goal reached</Badge>
        <Badge>Waiting on you</Badge>
      </div>
    ),
  },
  {
    id: 'ai-label',
    title: 'AiLabel',
    components: ['AiLabel'],
    render: () => (
      <div className="docs-row" data-ai="">
        <p className="lgd-strong">Suggested owner</p>
        <AiLabel />
      </div>
    ),
  },
  {
    id: 'hero',
    title: 'Hero',
    components: ['Hero'],
    page: true,
    render: () => (
      <Page>
        <Hero
          eyebrow="Terra One"
          title="Every resource gets an owner"
          lede="Find who owns each unmanaged cloud resource, with the evidence to prove it. Nothing changes until a person confirms."
          backdrop={<DitherBackdrop center={[0.3, 0.45]} />}
          actions={
            <>
              <LinkButton href="#/components/hero" kind="primary">
                Start a scan
              </LinkButton>
              <LinkButton href="#/components/hero">Talk to an engineer</LinkButton>
            </>
          }
        />
      </Page>
    ),
  },
  {
    id: 'dither-backdrop',
    title: 'DitherBackdrop',
    components: ['DitherBackdrop'],
    render: () => (
      <div className="docs-backdrop-demo">
        <DitherBackdrop />
      </div>
    ),
  },
  {
    id: 'path-backdrop',
    title: 'PathBackdrop',
    components: ['PathBackdrop'],
    render: () => (
      <div className="docs-backdrop-demo docs-backdrop-demo--sample">
        <PathBackdrop center={[0.3, 0.5]} />
        <p className="docs-backdrop-demo__title">Every resource gets an owner</p>
      </div>
    ),
  },
  {
    id: 'glow-backdrop',
    title: 'GlowBackdrop',
    components: ['GlowBackdrop'],
    render: () => (
      <div className="docs-backdrop-demo docs-backdrop-demo--sample">
        <GlowBackdrop />
        <p className="docs-backdrop-demo__title">Every resource gets an owner</p>
      </div>
    ),
  },
  {
    id: 'card',
    title: 'Card',
    components: ['Card'],
    render: () => (
      <Card title="vol-0a31f2">
        <p>EBS volume in eu-west-1. Unattached for 41 days.</p>
      </Card>
    ),
  },
  {
    id: 'page',
    title: 'Page, PageHead and Section',
    components: ['Page', 'PageHead', 'Section'],
    render: () => (
      <Page as="div">
        <PageHead eyebrow="Terra One" title="Unowned resources" lede="4 resources have no owner." />
        <Section heading="Needs an owner">
          <Card>
            <p>Sections sit 32px apart. Items inside a section sit 12px apart.</p>
          </Card>
        </Section>
        <Section heading="Suggested owner" ai>
          <Card>
            <p>Dana Okafor, Payments. Based on CloudTrail and git blame.</p>
          </Card>
        </Section>
      </Page>
    ),
  },
  {
    id: 'row',
    title: 'RowList and Row',
    components: ['RowList', 'Row'],
    render: () => (
      <Card flush>
        <RowList label="Unowned resources">
          <Row
            name="logs-export-2023"
            detail="S3 bucket in eu-west-1"
            meta="$96 a month"
            trailing={<Badge tone="critical">Public</Badge>}
            onPress={() => {}}
          />
          <Row name="vol-0a31f2" detail="EBS volume in eu-west-1" meta="$412 a month" onPress={() => {}} />
          <Row leading={<Avatar name="Dana Okafor" />} name="Dana Okafor" detail="Payments" />
        </RowList>
      </Card>
    ),
  },
  {
    id: 'lead-row',
    title: 'LeadList and LeadRow',
    components: ['LeadList', 'LeadRow'],
    render: () => (
      <Card flush>
        <LeadList>
          <LeadRow lead="CloudTrail">Created by d.okafor on 3 March</LeadRow>
          <LeadRow lead="Git blame">Terraform module last edited by Dana Okafor</LeadRow>
          <LeadRow lead="Tags">cost-centre: payments</LeadRow>
        </LeadList>
      </Card>
    ),
  },
  {
    id: 'top-nav',
    title: 'TopNav',
    components: ['TopNav'],
    render: () => (
      <TopNav
        brand="Terra One"
        brandHref="#/components/top-nav"
        label="Example app"
        current="#/components/top-nav"
        links={[
          { label: 'Resources', href: '#/components/top-nav' },
          { label: 'Owners', href: '#/components/avatar' },
          { label: 'Cost', href: '#/components/meter' },
        ]}
        actions={
          <LinkButton href="#/components/link-button" size="sm">
            Settings
          </LinkButton>
        }
      />
    ),
  },
  { id: 'tabs-contained', title: 'Tabs, contained', render: () => <ContainedTabsExample /> },
  {
    id: 'steps',
    title: 'Steps',
    components: ['Steps'],
    render: () => (
      <div className="docs-stack">
        <Steps
          label="Claim an unowned resource"
          current={2}
          steps={[
            { label: 'Find', description: 'A scan finds the resource' },
            { label: 'Suggest', description: 'AI ranks likely owners' },
            { label: 'Confirm', description: 'A person confirms the owner' },
            { label: 'Record', description: 'Both sides are kept' },
          ]}
        />
        <Steps
          label="Set up an account"
          orientation="vertical"
          current={1}
          steps={[
            { label: 'Connect', description: 'Read-only access to the cloud account' },
            { label: 'Scan', description: 'Find every resource and its tags' },
            { label: 'Review', description: 'Confirm the owners AI suggests' },
          ]}
        />
      </div>
    ),
  },
  { id: 'tree-view', title: 'TreeView', components: ['TreeView'], render: () => <TreeViewExample /> },
  { id: 'notification', title: 'Notification', components: ['Notification', 'NotificationList'], render: () => <NotificationExample /> },
  {
    id: 'status-sheet',
    title: 'StatusSheet',
    components: ['StatusSheet'],
    overlay: true,
    render: ({ open }) => <StatusSheetExample open={open} />,
  },
  { id: 'table', title: 'Table', components: ['Table'], render: () => <TableExample /> },
  {
    id: 'metric',
    title: 'Metric',
    components: ['Metric'],
    render: () => (
      <div className="docs-metrics">
        <Metric label="Unowned resources" value={4} change="3 fewer since Monday" trend="down" history={[9, 8, 8, 6, 5, 4, 4]} />
        <Metric label="Owned" value={90} unit="%" change="Goal reached" trend="up" tone="success" />
        <Metric label="Cost of unowned" value="1,691" unit="$ a month" change="No change this week" trend="flat" />
      </div>
    ),
  },
  {
    id: 'bar-list',
    title: 'BarList',
    components: ['BarList'],
    render: () => (
      <BarList
        label="Monthly cost of unowned resources by team ($)"
        items={[
          { label: 'Checkout', value: 1180 },
          { label: 'Payments', value: 412 },
          { label: 'Data platform', value: 96 },
          { label: 'Platform', value: 3 },
        ]}
      />
    ),
  },
  {
    id: 'file-card',
    title: 'FileCard',
    components: ['FileCard'],
    render: () => (
      <div className="docs-stack">
        <FileCard name="unowned-resources.csv" size="24 KB" meta="Exported today at 09:14" href="#/components/file-card" />
        <FileCard name="ownership-report-march.pdf" size="1.2 MB" meta="Added by Priya Raman" action={<Button size="sm">Remove</Button>} />
        <FileCard name="main.tf" size="3 KB" meta="Evidence from git blame" />
      </div>
    ),
  },
  {
    id: 'sparkline',
    title: 'Sparkline',
    components: ['Sparkline'],
    render: () => (
      <div className="docs-stack">
        <Sparkline label="CPU" unit="%" data={[40, 52, 48, 61, 58, 66, 71]} />
        <Sparkline label="Unowned resources" data={[9, 8, 8, 6, 5, 4, 4]} />
      </div>
    ),
  },
  {
    id: 'line-chart',
    title: 'LineChart',
    components: ['LineChart'],
    render: () => (
      <LineChart
        label="Sandbox load"
        unit="%"
        yLabel="Use (%)"
        xLabel="Hour (UTC)"
        categories={['08', '09', '10', '11', '12', '13', '14', '15', '16', '17']}
        series={[
          { name: 'cpu', values: [22, 28, 24, 46, 38, 52, 41, 55, 50, 71] },
          { name: 'memory', values: [30, 31, 31, 33, 34, 34, 36, 37, 38, 40] },
          { name: 'disk', values: [12, 12, 13, 13, 15, 15, 16, 18, 18, 19] },
        ]}
      />
    ),
  },
  {
    id: 'bar-chart',
    title: 'BarChart',
    components: ['BarChart'],
    render: () => (
      <BarChart
        label="Monthly cost of unowned resources"
        yLabel="Cost ($)"
        xLabel="Month"
        categories={['Jan', 'Feb', 'Mar', 'Apr']}
        series={[
          { name: 'Checkout', values: [1180, 1240, 990, 860] },
          { name: 'Payments', values: [412, 430, 455, 380] },
          { name: 'Platform', values: [96, 120, 80, 40] },
        ]}
      />
    ),
  },
  {
    id: 'donut-chart',
    title: 'DonutChart',
    components: ['DonutChart'],
    render: () => (
      <DonutChart
        label="Resources by owner status"
        totalLabel="Resources"
        slices={[
          { label: 'Confirmed', value: 38 },
          { label: 'Suggested', value: 2 },
          { label: 'Asked', value: 1 },
          { label: 'Unknown', value: 1 },
        ]}
      />
    ),
  },
  { id: 'segments', title: 'Segments', components: ['Segments'], render: () => <SegmentsExample /> },
  { id: 'tabs', title: 'Tabs and TabPanel', components: ['Tabs', 'TabPanel'], render: () => <TabsExample /> },
  { id: 'sheet', title: 'Sheet', components: ['Sheet'], overlay: true, render: ({ open }) => <SheetExample open={open} /> },
  { id: 'toast', title: 'Toast', components: ['Toast'], overlay: true, render: ({ open }) => <ToastExample open={open} /> },
  {
    id: 'confirm-sheet',
    title: 'ConfirmSheet',
    components: ['ConfirmSheet'],
    overlay: true,
    render: ({ open }) => <ConfirmSheetExample open={open} />,
  },
  {
    id: 'field',
    title: 'Field and TextArea',
    components: ['Field', 'TextArea'],
    render: () => (
      <div className="docs-stack">
        <Field label="Search resources" hideLabel type="search" />
        <Field label="Owner's email" type="email" hint="We send one message asking them to confirm." />
        <Field label="Cost centre" defaultValue="payments team" error="Use the short code, like PAY-01." />
        <TextArea label="Reason for the change" hint="Shown in the resource's history." />
      </div>
    ),
  },
  { id: 'checkbox', title: 'Checkbox', components: ['Checkbox'], render: () => <CheckboxExample /> },
  { id: 'selection-bar', title: 'SelectionBar', components: ['SelectionBar'], render: () => <SelectionBarExample /> },
  {
    id: 'meter',
    title: 'Meter',
    components: ['Meter'],
    render: () => (
      <div className="docs-stack">
        <Meter label="Resources with an owner" value={38} max={42} valueText="38 of 42" />
        <Meter label="Monthly budget used" value={64} valueText="64%" />
        <Meter shape="ring" label="Owned" value={90} valueText="90%" />
        <Meter shape="gauge" label="Disk used" value={64} valueText="64%" />
      </div>
    ),
  },
  {
    id: 'tooltip',
    title: 'Tooltip',
    components: ['Tooltip'],
    render: () => (
      <div className="docs-row docs-row--tall">
        <Tooltip content="Two of three clues point to the same person." placement="bottom">
          <Button kind="quiet">Medium confidence</Button>
        </Tooltip>
      </div>
    ),
  },
  {
    id: 'avatar',
    title: 'Avatar',
    components: ['Avatar'],
    render: () => (
      <Card flush>
        <RowList label="People">
          <Row leading={<Avatar name="Dana Okafor" />} name="Dana Okafor" detail="Payments" />
          <Row leading={<Avatar name="Platform" size="sm" />} name="Platform" detail="Team" />
        </RowList>
      </Card>
    ),
  },
  {
    id: 'code-block',
    title: 'CodeBlock',
    components: ['CodeBlock'],
    render: () => (
      <div className="docs-stack">
        <CodeBlock label="Before" language="JSON" marked={[3]} code={POLICY_BEFORE} />
        <CodeBlock label="After" language="JSON" marked={[3]} code={POLICY_AFTER} />
        <CodeBlock label="Check who can read it" language="Shell" wrap={false} code="aws s3api get-bucket-policy --bucket logs-export-2023 --query Policy --output text" />
      </div>
    ),
  },
  {
    id: 'new-part',
    title: 'NewPart',
    components: ['NewPart'],
    render: () => (
      <Card>
        <p>
          Open the search with{' '}
          <NewPart as="span" name="shortcut-hint" job="Show which keys run a command" why="No component shows keyboard keys">
            <kbd>Ctrl</kbd> + <kbd>K</kbd>
          </NewPart>
          .
        </p>
        <p>The keys above are a new part. It looks ordinary, but it carries a label that says what it is for and why no component fit.</p>
      </Card>
    ),
  },
  {
    id: 'note',
    title: 'Note',
    components: ['Note'],
    render: () => (
      <div className="docs-stack">
        <Note title="This bucket has had no owner for 90 days">It will be listed in the next cost review.</Note>
        <Note tone="critical" title="3 of 12 owners were not notified">
          Slack did not answer. The other 9 messages were sent. Try again in a minute.
        </Note>
      </div>
    ),
  },
  {
    id: 'status-tile',
    title: 'StatusTile and TileGroup',
    components: ['StatusTile', 'TileGroup'],
    render: () => (
      <div className="docs-stack">
        <TileGroup label="eu-west-1">
          <StatusTile label="db-01">01</StatusTile>
          <StatusTile label="db-02">02</StatusTile>
          <StatusTile label="db-03" tone="caution" onPress={() => {}}>
            03
          </StatusTile>
          <StatusTile label="db-04">04</StatusTile>
          <StatusTile label="db-05" tone="critical" onPress={() => {}}>
            05
          </StatusTile>
          <StatusTile label="db-06">06</StatusTile>
        </TileGroup>
        <TileGroup label="us-east-1">
          <StatusTile label="db-07">07</StatusTile>
          <StatusTile label="db-08">08</StatusTile>
        </TileGroup>
      </div>
    ),
  },
  { id: 'pattern-ai-suggestion', title: 'AI suggestion with evidence', render: () => <AiSuggestion /> },
  {
    id: 'pattern-ownership-handoff',
    title: 'Ownership hand-off',
    overlay: true,
    render: ({ open }) => <OwnershipHandoff initialOpen={open} />,
  },
  {
    id: 'pattern-severity-review',
    title: 'Severity review',
    overlay: true,
    render: ({ open }) => <SeverityReview initialOpen={open} />,
  },
  {
    id: 'pattern-confirm-or-undo',
    title: 'Confirm or undo',
    overlay: true,
    render: ({ open }) => <ConfirmOrUndo initialOpen={open} />,
  },
  { id: 'pattern-partial-failure', title: 'Partial failure', render: () => <PartialFailure /> },
  { id: 'pattern-empty-and-done', title: 'Empty and done states', render: () => <EmptyAndDone /> },
  { id: 'pattern-chatbot-streaming', title: 'Streaming', simulated: true, render: ({ play }) => <Streaming play={play} /> },
  {
    id: 'pattern-chatbot-response-refinement',
    title: 'Response refinement',
    simulated: true,
    render: ({ play }) => <ResponseRefinement play={play} />,
  },
  {
    id: 'pattern-chatbot-chat-artifacts',
    title: 'Chat artifacts',
    simulated: true,
    overlay: true,
    render: ({ open, play }) => <ChatArtifacts play={play} initialOpen={open} />,
  },
  { id: 'pattern-chatbot-follow-up-chips', title: 'Follow-up chips', simulated: true, render: ({ play }) => <FollowUpChips play={play} /> },
  {
    id: 'pattern-chatbot-interrupt-and-resume',
    title: 'Interrupt and resume',
    simulated: true,
    render: ({ play }) => <InterruptResume play={play} />,
  },
  { id: 'pattern-chatbot-thread-branching', title: 'Thread branching', simulated: true, render: ({ play }) => <ThreadBranching play={play} /> },
  {
    id: 'pattern-chatbot-regeneration-carousel',
    title: 'Regeneration carousel',
    simulated: true,
    render: ({ play }) => <RegenerationCarousel play={play} />,
  },
  { id: 'pattern-chatbot-repair-contract', title: 'Repair contract', simulated: true, render: ({ play }) => <RepairContract play={play} /> },
  { id: 'pattern-chatbot-memory-scope-toggle', title: 'Memory scope toggle', simulated: true, render: ({ play }) => <MemoryScope play={play} /> },
  { id: 'pattern-chatbot-history-search', title: 'Conversation history search', simulated: true, render: ({ play }) => <HistorySearch play={play} /> },
  { id: 'pattern-chatbot-message-pinning', title: 'Message pinning', simulated: true, render: ({ play }) => <MessagePinning play={play} /> },
  {
    id: 'pattern-chatbot-conversation-tags',
    title: 'Conversation tags and labels',
    simulated: true,
    render: ({ play }) => <ConversationTags play={play} />,
  },
  {
    id: 'pattern-chatbot-export-conversation',
    title: 'Export conversation',
    simulated: true,
    render: ({ play }) => <ExportConversation play={play} />,
  },
  {
    id: 'pattern-chatbot-conversation-templates',
    title: 'Conversation templates',
    simulated: true,
    render: ({ play }) => <ConversationTemplates play={play} />,
  },
  { id: 'pattern-agents-tool-use', title: 'Tool use', simulated: true, render: ({ play }) => <ToolUse play={play} /> },
  { id: 'pattern-agents-autonomy-budgets', title: 'Autonomy budgets', simulated: true, render: ({ play }) => <AutonomyBudget play={play} /> },
  { id: 'pattern-agents-human-in-the-loop', title: 'Human in the loop', simulated: true, render: ({ play }) => <HumanInTheLoop play={play} /> },
  { id: 'pattern-agents-autonomy-modes', title: 'Suggest, ask first, act', simulated: true, render: ({ play }) => <AutonomyModes play={play} /> },
  { id: 'pattern-agents-per-action-autonomy', title: 'Per-action autonomy', simulated: true, render: () => <PerActionAutonomy /> },
  { id: 'pattern-agents-pre-task-cost-estimate', title: 'Pre-task cost estimate', simulated: true, render: () => <CostEstimate /> },
  { id: 'pattern-agents-sandbox-preview', title: 'Sandbox preview', simulated: true, render: () => <SandboxPreview /> },
  { id: 'pattern-agents-blast-radius', title: 'Blast radius', simulated: true, render: () => <BlastRadius /> },
  {
    id: 'pattern-agents-reversibility-marking',
    title: 'Reversibility marking',
    simulated: true,
    overlay: true,
    render: ({ open }) => <ReversibilityMarking initialOpen={open} />,
  },
  { id: 'pattern-agents-time-delayed-execution', title: 'Time-delayed execution', simulated: true, render: ({ play }) => <TimeDelayed play={play} /> },
  { id: 'pattern-agents-autonomous-mode-display', title: 'Autonomous mode display', simulated: true, render: ({ play }) => <AutonomousMode play={play} /> },
  { id: 'pattern-agents-ambient-presence', title: 'Ambient presence', simulated: true, render: () => <AmbientPresence /> },
  {
    id: 'pattern-agents-escalation-thresholds',
    title: 'Escalation thresholds',
    simulated: true,
    render: ({ play }) => <EscalationThresholds play={play} />,
  },
  { id: 'pattern-agents-checkpoints-and-restore', title: 'Checkpoints and restore', simulated: true, render: () => <Checkpoints /> },
  { id: 'pattern-agents-agent-orchestration', title: 'Agent orchestration', simulated: true, render: ({ play }) => <Orchestration play={play} /> },
  { id: 'pattern-agents-error-recovery', title: 'Error recovery strategies', simulated: true, render: ({ play }) => <ErrorRecovery play={play} /> },
  { id: 'pattern-agents-self-correction', title: 'Self-correction', simulated: true, render: ({ play }) => <SelfCorrection play={play} /> },
  { id: 'pattern-agents-human-handoff', title: 'Human handoff', simulated: true, render: ({ play }) => <HumanHandoff play={play} /> },
  { id: 'pattern-agents-context-portability', title: 'Context portability', simulated: true, render: () => <ContextPortability /> },
  { id: 'pattern-agents-memory-management', title: 'Memory management', simulated: true, render: () => <MemoryManagement /> },
  { id: 'pattern-agents-workflow-builder', title: 'Workflow builder', simulated: true, render: () => <WorkflowBuilder /> },
  { id: 'pattern-agents-conditional-logic', title: 'Conditional logic and branching', simulated: true, render: () => <ConditionalLogic /> },
  { id: 'pattern-agents-scheduled-tasks', title: 'Scheduled tasks', simulated: true, render: () => <ScheduledTasks /> },
  { id: 'pattern-agents-multi-step-forms', title: 'Multi-step forms with AI', simulated: true, render: ({ play }) => <MultiStepForm initialStep={play ? 0 : 1} /> },
  { id: 'pattern-agents-performance-metrics', title: 'Agent performance metrics', simulated: true, render: () => <PerformanceMetrics /> },
  { id: 'pattern-agents-agent-versioning', title: 'Agent versioning', simulated: true, render: () => <Versioning /> },
  {
    id: 'pattern-agents-agent-marketplace',
    title: 'Agent marketplace',
    simulated: true,
    overlay: true,
    render: ({ open }) => <Marketplace initialOpen={open} />,
  },
  { id: 'pattern-inputs-tool-switching', title: 'Tool switching in the composer', simulated: true, render: ({ play }) => <ToolSwitching play={play} /> },
  { id: 'pattern-inputs-multimodal-input', title: 'Multimodal input', simulated: true, render: () => <MultimodalInput /> },
  { id: 'pattern-inputs-context-chips', title: 'Context chip management', simulated: true, render: ({ play }) => <ContextChips play={play} /> },
  { id: 'pattern-inputs-prompt-starters', title: 'Prompt starters', simulated: true, render: () => <PromptStarters /> },
  { id: 'pattern-inputs-smart-autocomplete', title: 'Smart autocomplete', simulated: true, render: ({ play }) => <SmartAutocomplete play={play} /> },
  { id: 'pattern-inputs-slash-commands', title: 'Slash commands', simulated: true, render: ({ play }) => <SlashCommands play={play} /> },
  { id: 'pattern-inputs-context-mentions', title: 'Context mentions', simulated: true, render: ({ play }) => <ContextMentions play={play} /> },
  { id: 'pattern-inputs-predictive-type', title: 'Predictive type', simulated: true, render: ({ play }) => <PredictiveType play={play} /> },
  {
    id: 'pattern-inputs-command-bar',
    title: 'Command bar',
    simulated: true,
    overlay: true,
    render: ({ open }) => <CommandBarPattern initialOpen={open} />,
  },
  { id: 'pattern-inputs-magic-edit', title: 'Magic edit', simulated: true, render: ({ play }) => <MagicEdit play={play} /> },
  { id: 'pattern-inputs-ai-context-menu', title: 'AI context menu', simulated: true, render: ({ play }) => <AiContextMenu play={play} /> },
  { id: 'pattern-inputs-tone-sliders', title: 'Tone sliders', simulated: true, render: () => <ToneSliders /> },
  { id: 'pattern-inputs-persona-selector', title: 'Persona selector', simulated: true, render: ({ play }) => <PersonaSelector play={play} /> },
  { id: 'pattern-inputs-input-mode-toggle', title: 'Input mode toggle', simulated: true, render: () => <InputModeToggle /> },
  { id: 'pattern-inputs-voice-input', title: 'Voice input', simulated: true, render: ({ play }) => <VoiceInput play={play} /> },
  { id: 'pattern-inputs-gesture-input', title: 'Gesture input', simulated: true, render: ({ play }) => <GestureInput play={play} /> },
  {
    id: 'pattern-inputs-file-upload-with-ai-preview',
    title: 'File upload with AI preview',
    simulated: true,
    render: ({ play }) => <FilePreview play={play} />,
  },
  { id: 'pattern-inputs-batch-input-processing', title: 'Batch input processing', simulated: true, render: ({ play }) => <BatchInput play={play} /> },
  {
    id: 'proof-ownership',
    title: 'Ownership flow',
    overlay: true,
    page: true,
    render: ({ open }) => <OwnershipScreen initialOpen={open} />,
  },
];

// A component with no example of its own borrows the pattern that shows it.
const BORROWED: Record<string, string> = { CommandBar: 'pattern-inputs-command-bar' };
export const exampleFor = (component: string) =>
  examples.find((example) => example.components?.includes(component)) ?? examples.find((example) => example.id === BORROWED[component]);
// Every example after the first that shows a component, for the Examples section of its page.
export const moreExamplesFor = (component: string) => {
  const first = exampleFor(component);
  return examples.filter((example) => example !== first && example.components?.includes(component));
};
export const exampleById = (id: string) => examples.find((example) => example.id === id);
