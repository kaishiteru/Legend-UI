import { List as MenuIcon } from '@phosphor-icons/react';
import { marked } from 'marked';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  LeadList,
  LeadRow,
  Page,
  PageHead,
  SearchBar,
  Section,
  Segments,
  Sheet,
  SideNav,
} from '@legend-ui/react';
import { tokens } from '@legend-ui/core/tokens';
import agentsMd from '../../AGENTS.md?raw';
import changelogMd from '../../CHANGELOG.md?raw';
import { Playground } from './Playground';
import { CATEGORIES, kebab, manifests, navSections, patterns, routes, type Manifest } from './data';
import { exampleById } from './examples';
import { OwnershipScreen } from './proof/OwnershipScreen';
import { PHASES, versaMap } from './versa';

declare global {
  interface Window {
    __LG_ROUTES__?: string[];
  }
}

type Theme = 'dark' | 'light';
const THEMES: ReadonlyArray<{ value: Theme; label: string }> = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
];

const currentRoute = () => {
  const route = location.hash.replace(/^#\/?/, '');
  return routes.includes(route) ? route : 'getting-started';
};

/** Our own Markdown files, rendered to HTML. Wide tables get a focusable scroll region. */
function Prose({ markdown }: { markdown: string }) {
  const html = (marked.parse(markdown, { async: false }) as string)
    .replaceAll('<table>', '<div class="docs-scroll" tabindex="0" role="region" aria-label="Table"><table>')
    .replaceAll('</table>', '</table></div>');
  return <div className="docs-prose" dangerouslySetInnerHTML={{ __html: html }} />;
}

function Code({ label, children }: { label: string; children: string }) {
  return (
    <pre className="docs-code docs-scroll" tabIndex={0} role="region" aria-label={label}>
      <code>{children}</code>
    </pre>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="docs-list">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function GettingStarted() {
  return (
    <>
      <PageHead
        eyebrow="Legend UI 0.1"
        title="A calm UI kit for technical tools"
        lede="For infrastructure, developer tools, data and AI products, and for the agents that build them."
      />
      <Section heading="What makes it different">
        <Card flush>
          <LeadList>
            <LeadRow lead="Calm">Colour and chips appear only when something needs doing.</LeadRow>
            <LeadRow lead="Instrument">Outlines, square-ish corners, tabular numbers, one hidden grid.</LeadRow>
            <LeadRow lead="Honest AI">AI content is labelled, shows its sources and confidence, and never takes the decision.</LeadRow>
            <LeadRow lead="Safe">Confirm what can't be taken back. Offer Undo for what can.</LeadRow>
            <LeadRow lead="Agent friendly">The rules are machine-readable and enforced by checks.</LeadRow>
          </LeadList>
        </Card>
      </Section>
      <Section heading="Install">
        <Code label="Install commands">
          {`npm install @legend-ui/react @legend-ui/core @phosphor-icons/react\n\n# or copy the source into your app\nnpx legend-ui add button card page`}
        </Code>
        <Code label="Setup code">
          {`import '@legend-ui/core/legend.css';\nimport '@legend-ui/react/styles.css';\nimport { Button } from '@legend-ui/react';`}
        </Code>
        <p>Load Manrope in your app. Dark is the default theme; set data-theme="light" on the html element for light.</p>
      </Section>
      <Section heading="Components">
        <Card flush>
          <LeadList>
            {CATEGORIES.map((category) => (
              <LeadRow key={category.id} lead={category.heading}>
                {manifests
                  .filter((manifest) => manifest.category === category.id)
                  .map((manifest, index) => (
                    <span key={manifest.name}>
                      {index > 0 ? ', ' : ''}
                      <a href={`#/components/${kebab(manifest.name)}`}>{manifest.name}</a>
                    </span>
                  ))}
              </LeadRow>
            ))}
          </LeadList>
        </Card>
      </Section>
    </>
  );
}

function Rules() {
  return (
    <>
      <PageHead
        eyebrow="Start"
        title="Rules for agents"
        lede="Twelve rules from AGENTS.md. Each one names the check that enforces it."
      />
      <Prose markdown={agentsMd.replace(/^# .+$/m, '')} />
    </>
  );
}

function Changelog() {
  return (
    <>
      <PageHead eyebrow="Start" title="Changelog" />
      <Prose markdown={changelogMd.replace(/^# .+$/m, '')} />
    </>
  );
}

function FromVersa() {
  const available = versaMap.filter((entry) => entry.status === 'available');
  const rest = versaMap.filter((entry) => entry.status === 'not-planned');
  return (
    <>
      <PageHead
        eyebrow="Start"
        title="Coming from Versa UI"
        lede={`Legend UI covers the same ground under its own names and its own rules. ${available.length} of ${versaMap.length} Versa UI components have a Legend equivalent today.`}
      />
      <Section heading="Available now">
        <p>
          Nothing is copied from Versa UI. Each component is written from Legend's tokens, with no Tailwind and no
          runtime dependency beyond React.
        </p>
        <Card flush>
          <LeadList>
            {available.map((entry) => (
              <LeadRow key={entry.versa} lead={entry.versa}>
                <a href={`#/components/${kebab(entry.legend!)}`}>{entry.legend}</a>
                {entry.note === entry.legend ? '' : `: ${entry.note}`}
              </LeadRow>
            ))}
          </LeadList>
        </Card>
      </Section>
      {PHASES.map(({ phase, title }) => (
        <Section key={phase} heading={`Phase ${phase}: ${title}`}>
          <p>
            {versaMap
              .filter((entry) => entry.note === `Planned for phase ${phase}`)
              .map((entry) => entry.versa)
              .join(', ')}
            .
          </p>
        </Section>
      ))}
      <Section heading="Not planned">
        <Card flush>
          <LeadList>
            {rest.map((entry) => (
              <LeadRow key={entry.versa} lead={entry.versa}>
                {entry.note}
              </LeadRow>
            ))}
          </LeadList>
        </Card>
      </Section>
    </>
  );
}

function Tokens() {
  const entries = Object.entries(tokens);
  const group = (prefix: string) => entries.filter(([name]) => name.startsWith(`${prefix}.`));
  return (
    <>
      <PageHead
        eyebrow="Foundations"
        title="Tokens"
        lede="One source of truth, tokens/legend.tokens.json, built to CSS variables. Components never hold a raw value."
      />
      <Section heading="Colour">
        <p>Red is critical or failed. Amber is caution. Green is a goal reached. Purple marks things you can press. Everything else is neutral.</p>
        <Card flush>
          <LeadList>
            {group('color').map(([name, token]) => (
              <LeadRow key={name} lead={<span className="docs-swatch" style={{ background: `var(${token.var})` }} />}>
                <code>{token.var}</code>
                <br />
                {'description' in token ? token.description : ''}
              </LeadRow>
            ))}
          </LeadList>
        </Card>
      </Section>
      <Section heading="Space">
        <p>Base unit 4px. Only these steps exist. Gaps belong to the parent, never to a child's margin.</p>
        <Card flush>
          <LeadList>
            {group('space').map(([name, token]) => (
              <LeadRow key={name} lead={'value' in token ? String(token.value) : ''}>
                <code>{token.var}</code>
                {'description' in token ? `: ${token.description}` : ''}
              </LeadRow>
            ))}
          </LeadList>
        </Card>
      </Section>
      <Section heading="Type">
        <p>One family, five roles. Monospace only inside code.</p>
        <Card flush>
          <LeadList>
            {group('type').map(([name, token]) => (
              <LeadRow key={name} lead={name.replace('type.', '')}>
                <span style={{ font: `var(${token.var})` }}>{'description' in token ? token.description : ''}</span>
                <br />
                <code>font: var({token.var})</code>
              </LeadRow>
            ))}
          </LeadList>
        </Card>
      </Section>
      <Section heading="Shape and size">
        <Card flush>
          <LeadList>
            {[...group('radius'), ...group('size'), ...group('border')].map(([name, token]) => (
              <LeadRow key={name} lead={'value' in token ? String(token.value) : ''}>
                <code>{token.var}</code>
                {'description' in token ? `: ${token.description}` : ''}
              </LeadRow>
            ))}
          </LeadList>
        </Card>
      </Section>
    </>
  );
}

function ComponentPage({ manifest }: { manifest: Manifest }) {
  const category = CATEGORIES.find((item) => item.id === manifest.category)?.heading ?? manifest.category;
  return (
    <>
      <Breadcrumbs items={[{ label: 'Components', href: '#/getting-started' }, { label: category }, { label: manifest.name }]} />
      <PageHead title={manifest.name} lede={manifest.purpose} />
      <Section heading="Playground">
        <Playground key={manifest.name} manifest={manifest} />
      </Section>
      <Section heading="Install">
        <Code label="Import">{manifest.import}</Code>
        <Code label="Copy-in command">{manifest.add}</Code>
      </Section>
      <Section heading="Usage">
        <Code label={`${manifest.name} usage`}>{manifest.example}</Code>
        <Card flush>
          <LeadList>
            <LeadRow lead="Use when">
              <List items={manifest.whenToUse} />
            </LeadRow>
            <LeadRow lead="Avoid">
              <List items={manifest.whenNotToUse} />
            </LeadRow>
          </LeadList>
        </Card>
      </Section>
      <Section heading="Accessibility">
        <List items={manifest.accessibility} />
      </Section>
      <Section heading="Props">
        {manifest.props.length > 0 ? (
          <Card flush>
            <LeadList>
              {manifest.props.map((prop) => (
                <LeadRow key={prop.name} lead={<code>{prop.name}</code>}>
                  <code>{prop.type}</code>
                  {prop.required ? ' · required' : ''}
                  {prop.default ? ` · default ${prop.default}` : ''}
                  {prop.description ? (
                    <>
                      <br />
                      {prop.description}
                    </>
                  ) : null}
                </LeadRow>
              ))}
            </LeadList>
          </Card>
        ) : (
          <p>No props.</p>
        )}
      </Section>
      <Section heading="A common mistake">
        <Code label={`${manifest.name} common mistake`}>{manifest.mistake}</Code>
      </Section>
    </>
  );
}

function PatternPage({ id }: { id: string }) {
  const pattern = patterns.find((item) => item.id === id)!;
  const example = exampleById(`pattern-${id}`);
  return (
    <>
      <PageHead eyebrow="Patterns" title={pattern.title} lede={pattern.summary} />
      {example ? (
        <Section heading="Working example">
          <Card key={id}>{example.render({ open: false })}</Card>
        </Section>
      ) : null}
      <Prose markdown={pattern.body} />
    </>
  );
}

function Proof() {
  return (
    <>
      <PageHead
        eyebrow="Proof"
        title="Ownership flow"
        lede="The ownership flow, built on Legend UI alone. Open a resource to see the AI suggestion and its evidence, or select rows for bulk actions."
      />
      <Card flush>
        <OwnershipScreen as="div" />
      </Card>
    </>
  );
}

function pageFor(route: string): { title: string; content: ReactNode } {
  const [area, id] = route.split('/');
  if (area === 'components') {
    const manifest = manifests.find((item) => kebab(item.name) === id)!;
    return { title: manifest.name, content: <ComponentPage manifest={manifest} /> };
  }
  if (area === 'patterns') return { title: patterns.find((item) => item.id === id)!.title, content: <PatternPage id={id} /> };
  if (area === 'rules') return { title: 'Rules for agents', content: <Rules /> };
  if (area === 'versa') return { title: 'Coming from Versa UI', content: <FromVersa /> };
  if (area === 'changelog') return { title: 'Changelog', content: <Changelog /> };
  if (area === 'tokens') return { title: 'Tokens', content: <Tokens /> };
  if (area === 'proof') return { title: 'Ownership flow', content: <Proof /> };
  return { title: 'Getting started', content: <GettingStarted /> };
}

function Navigation({ route, theme, onTheme, onNavigate }: { route: string; theme: Theme; onTheme: (theme: Theme) => void; onNavigate: () => void }) {
  const [query, setQuery] = useState('');
  const wanted = query.trim().toLowerCase();
  const sections = navSections
    .map((section) => ({ ...section, items: section.items.filter((item) => item.label.toLowerCase().includes(wanted)) }))
    .filter((section) => section.items.length > 0);
  return (
    <div className="docs-nav">
      <SearchBar label="Search the docs" value={query} onChange={setQuery} />
      <div>
        <Segments label="Theme" options={THEMES} value={theme} onChange={onTheme} />
      </div>
      {sections.length > 0 ? (
        <SideNav label="Documentation" sections={sections} current={`#/${route}`} onNavigate={onNavigate} />
      ) : (
        <p role="status">No page matches "{query}".</p>
      )}
    </div>
  );
}

export function App({ initialTheme }: { initialTheme: Theme }) {
  const [route, setRoute] = useState(currentRoute);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [menuOpen, setMenuOpen] = useState(false);
  const content = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  const page = pageFor(route);

  useEffect(() => {
    window.__LG_ROUTES__ = routes;
    const onHashChange = () => setRoute(currentRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('legend-theme', theme);
    } catch {
      // Storage can be blocked; the theme still applies for this visit.
    }
  }, [theme]);

  // On each navigation: name the page, start at its top, and move focus to it for keyboard users.
  useEffect(() => {
    document.title = `${page.title} | Legend UI`;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    content.current?.focus({ preventScroll: true });
  }, [route, page.title]);

  const navigation = (
    <Navigation route={route} theme={theme} onTheme={setTheme} onNavigate={() => setMenuOpen(false)} />
  );

  return (
    <div className="docs-shell">
      <button type="button" className="docs-skip" onClick={() => content.current?.focus()}>
        Skip to content
      </button>
      <header className="docs-bar">
        <Button aria-haspopup="dialog" onClick={() => setMenuOpen(true)}>
          <MenuIcon aria-hidden="true" />
          Menu
        </Button>
        <a href="#/getting-started" className="docs-brand">
          Legend UI
        </a>
        <Badge>0.1</Badge>
      </header>
      <aside className="docs-side" aria-label="Site">
        <div className="docs-side__head">
          <a href="#/getting-started" className="docs-brand">
            Legend UI
          </a>
          <Badge>0.1</Badge>
        </div>
        {navigation}
      </aside>
      <div ref={content} tabIndex={-1} className="docs-content" data-route={route}>
        <Page>{page.content}</Page>
      </div>
      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Legend UI">
        {navigation}
      </Sheet>
    </div>
  );
}
