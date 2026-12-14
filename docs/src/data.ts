// Everything the docs site shows is read from the repo: manifests, patterns and Markdown files.

export interface Manifest {
  name: string;
  purpose: string;
  category: string;
  import: string;
  add: string;
  props: Array<{ name: string; type: string; required: boolean; default?: string; description?: string }>;
  variants: Record<string, string[]>;
  whenToUse: string[];
  whenNotToUse: string[];
  accessibility: string[];
  example: string;
  mistake: string;
}

export const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

export const manifests = Object.values(
  import.meta.glob<Manifest>('../../manifests/*.json', { eager: true, import: 'default' }),
).sort((a, b) => a.name.localeCompare(b.name));

const patternFiles = import.meta.glob<string>('../../patterns/*.md', { eager: true, query: '?raw', import: 'default' });

const chatbotFiles = import.meta.glob<string>('../../patterns/chatbot/*.md', { eager: true, query: '?raw', import: 'default' });

/** The chatbot patterns read in the order a chat is built: first the stream, then what people do with an answer. */
const CHATBOT_ORDER = [
  'streaming',
  'response-refinement',
  'chat-artifacts',
  'follow-up-chips',
  'interrupt-and-resume',
  'thread-branching',
  'regeneration-carousel',
  'repair-contract',
  'memory-scope-toggle',
  'history-search',
  'message-pinning',
  'conversation-tags',
  'export-conversation',
  'conversation-templates',
];
export const CHATBOT_GROUP = 'AI · Chatbot';

const inputFiles = import.meta.glob<string>('../../patterns/inputs/*.md', { eager: true, query: '?raw', import: 'default' });

/** The input patterns start with the message box itself, before the shortcuts and the other ways in. */
const INPUTS_ORDER = [
  'tool-switching',
  'multimodal-input',
  'context-chips',
  'prompt-starters',
  'smart-autocomplete',
  'slash-commands',
  'context-mentions',
  'predictive-type',
  'command-bar',
  'magic-edit',
  'ai-context-menu',
  'tone-sliders',
  'persona-selector',
  'input-mode-toggle',
  'voice-input',
  'gesture-input',
  'file-upload-with-ai-preview',
  'batch-input-processing',
];
export const INPUTS_GROUP = 'AI · Inputs';

const agentFiles = import.meta.glob<string>('../../patterns/agents/*.md', { eager: true, query: '?raw', import: 'default' });

/** The agent patterns start with what an agent may do, before the patterns for watching and correcting it. */
const AGENTS_ORDER = [
  'tool-use',
  'autonomy-budgets',
  'human-in-the-loop',
  'autonomy-modes',
  'per-action-autonomy',
  'pre-task-cost-estimate',
  'sandbox-preview',
  'blast-radius',
  'reversibility-marking',
  'time-delayed-execution',
  'autonomous-mode-display',
  'ambient-presence',
  'escalation-thresholds',
  'checkpoints-and-restore',
  'agent-orchestration',
  'error-recovery',
  'self-correction',
  'human-handoff',
  'context-portability',
  'memory-management',
  'workflow-builder',
  'conditional-logic',
  'scheduled-tasks',
  'multi-step-forms',
  'performance-metrics',
  'agent-versioning',
  'agent-marketplace',
];
export const AGENTS_GROUP = 'AI · Agents';

function readPatterns(files: Record<string, string>, group: string, prefix = '') {
  return Object.entries(files).map(([path, text]) => {
    const name = path.split('/').pop()!.replace(/\.md$/, '');
    const parts = text.split(/\r?\n\r?\n/);
    return {
      id: `${prefix}${name}`,
      name,
      group,
      title: /^# (.+)$/m.exec(text)?.[1] ?? name,
      summary: (parts[1] ?? '').replace(/\s+/g, ' ').trim(),
      body: parts.slice(2).join('\n\n').replace(/## Example[\s\S]*$/, ''),
    };
  });
}

const byOrder = (list: string[]) => (a: { name: string; title: string }, b: { name: string; title: string }) => {
  const place = (name: string) => (list.includes(name) ? list.indexOf(name) : list.length);
  return place(a.name) - place(b.name) || a.title.localeCompare(b.title);
};

/** Where each group of AI patterns comes from. The credit is shown on every pattern page in the group. */
export const PATTERN_SOURCES: Record<string, { name: string; href: string }> = {
  [CHATBOT_GROUP]: { name: 'chatbot patterns', href: 'https://aiuxplayground.com/patterns/chatbot' },
  [INPUTS_GROUP]: { name: 'input patterns', href: 'https://aiuxplayground.com/patterns/input' },
  [AGENTS_GROUP]: { name: 'agent patterns', href: 'https://aiuxplayground.com/patterns/agents' },
};

export const patterns = [
  ...readPatterns(patternFiles, 'Patterns').sort((a, b) => a.title.localeCompare(b.title)),
  ...readPatterns(chatbotFiles, CHATBOT_GROUP, 'chatbot-').sort(byOrder(CHATBOT_ORDER)),
  ...readPatterns(inputFiles, INPUTS_GROUP, 'inputs-').sort(byOrder(INPUTS_ORDER)),
  ...readPatterns(agentFiles, AGENTS_GROUP, 'agents-').sort(byOrder(AGENTS_ORDER)),
];

/** Category order in the navigation, with the heading shown for each. */
export const CATEGORIES: ReadonlyArray<{ id: string; heading: string }> = [
  { id: 'Actions', heading: 'Actions' },
  { id: 'Inputs', heading: 'Inputs' },
  { id: 'Navigation', heading: 'Navigation' },
  { id: 'Overlays', heading: 'Overlays' },
  { id: 'Display', heading: 'Data display' },
  { id: 'Charts', heading: 'Charts' },
  { id: 'Layout', heading: 'Layout' },
  { id: 'AI', heading: 'AI' },
];

export interface NavSection {
  heading: string;
  items: Array<{ label: string; href: string }>;
}

export const navSections: NavSection[] = [
  {
    heading: 'Start',
    items: [
      { label: 'Getting started', href: '#/getting-started' },
      { label: 'Rules for agents', href: '#/rules' },
      { label: 'Changelog', href: '#/changelog' },
    ],
  },
  {
    heading: 'Foundations',
    items: [
      { label: 'Tokens', href: '#/tokens' },
      { label: 'Themes', href: '#/themes' },
      { label: 'Backdrops', href: '#/backdrops' },
      { label: 'Writing', href: '#/writing' },
      { label: 'Motion', href: '#/motion' },
    ],
  },
  ...CATEGORIES.map((category) => ({
    heading: category.heading,
    items: manifests
      .filter((manifest) => manifest.category === category.id)
      .map((manifest) => ({ label: manifest.name, href: `#/components/${kebab(manifest.name)}` })),
  })),
  ...[CHATBOT_GROUP, INPUTS_GROUP, AGENTS_GROUP, 'Patterns'].map((group) => ({
    heading: group,
    items: patterns.filter((pattern) => pattern.group === group).map((pattern) => ({ label: pattern.title, href: `#/patterns/${pattern.id}` })),
  })),
  { heading: 'Proof', items: [{ label: 'Ownership flow', href: '#/proof' }] },
];

export const routes = navSections.flatMap((section) => section.items.map((item) => item.href.slice(2)));

/**
 * Where "Buy Kai a coffee" goes: a PayPal.Me link, such as https://paypal.me/yourname. The button shows on every
 * page once this is set, and is hidden while it is empty.
 */
export const COFFEE_URL: string = 'https://paypal.me/legendui';
