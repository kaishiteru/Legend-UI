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

export const patterns = Object.entries(patternFiles)
  .map(([path, text]) => {
    const id = path.split('/').pop()!.replace(/\.md$/, '');
    const parts = text.split(/\r?\n\r?\n/);
    return {
      id,
      title: /^# (.+)$/m.exec(text)?.[1] ?? id,
      summary: (parts[1] ?? '').replace(/\s+/g, ' ').trim(),
      body: parts.slice(2).join('\n\n').replace(/## Example[\s\S]*$/, ''),
    };
  })
  .sort((a, b) => a.title.localeCompare(b.title));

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
  { heading: 'Patterns', items: patterns.map((pattern) => ({ label: pattern.title, href: `#/patterns/${pattern.id}` })) },
  { heading: 'Proof', items: [{ label: 'Ownership flow', href: '#/proof' }] },
];

export const routes = navSections.flatMap((section) => section.items.map((item) => item.href.slice(2)));
