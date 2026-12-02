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

const order = (name: string) => (CHATBOT_ORDER.includes(name) ? CHATBOT_ORDER.indexOf(name) : CHATBOT_ORDER.length);

export const patterns = [
  ...readPatterns(patternFiles, 'Patterns').sort((a, b) => a.title.localeCompare(b.title)),
  ...readPatterns(chatbotFiles, CHATBOT_GROUP, 'chatbot-').sort((a, b) => order(a.name) - order(b.name) || a.title.localeCompare(b.title)),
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
      { label: 'Backdrops', href: '#/backdrops' },
    ],
  },
  ...CATEGORIES.map((category) => ({
    heading: category.heading,
    items: manifests
      .filter((manifest) => manifest.category === category.id)
      .map((manifest) => ({ label: manifest.name, href: `#/components/${kebab(manifest.name)}` })),
  })),
  ...[CHATBOT_GROUP, 'Patterns'].map((group) => ({
    heading: group,
    items: patterns.filter((pattern) => pattern.group === group).map((pattern) => ({ label: pattern.title, href: `#/patterns/${pattern.id}` })),
  })),
  { heading: 'Proof', items: [{ label: 'Ownership flow', href: '#/proof' }] },
];

export const routes = navSections.flatMap((section) => section.items.map((item) => item.href.slice(2)));
