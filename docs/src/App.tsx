import { List as MenuIcon } from '@phosphor-icons/react';
import { marked } from 'marked';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  DitherBackdrop,
  Hero,
  LeadList,
  LeadRow,
  LinkButton,
  Page,
  PageHead,
  SearchBar,
  Section,
  Segments,
  Sheet,
  SideNav,
  Tag,
} from '@legend-ui/react';
import { tokens } from '@legend-ui/core/tokens';
import agentsMd from '../../AGENTS.md?raw';
import changelogMd from '../../CHANGELOG.md?raw';
import motionMd from '../../motion.md?raw';
import writingMd from '../../writing.md?raw';
import { Playground } from './Playground';
import { CATEGORIES, kebab, manifests, navSections, patterns, routes, type Manifest } from './data';
import { exampleById } from './examples';
import { OwnershipScreen } from './proof/OwnershipScreen';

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
      <Hero
        eyebrow="Legend UI 0.1"
        title="A legendary UI kit for technical tools"
        lede="For infrastructure, developer tools, data and AI products, and for the agents that build them."
        backdrop={<DitherBackdrop center={[0.3, 0.45]} />}
        actions={
          <>
            <LinkButton href="#/components/button" kind="primary">
              Browse components
            </LinkButton>
            <LinkButton href="#/rules">Read the rules</LinkButton>
          </>
        }
      />
      <Section heading="What makes it different">
        <Card flush>
          <LeadList>
            <LeadRow lead="Calm">Colour and chips appear only when something needs doing.</LeadRow>
            <LeadRow lead="Instrument">Outlines, square-ish corners, tabular numbers, one hidden grid.</LeadRow>
            <LeadRow lead="Honest AI">AI content is labelled and shows its sources and confidence. An agent acts only inside limits a person set.</LeadRow>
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
        <p>
          Load Manrope and Saira Semi Condensed in your app; the second is for page and hero titles. Dark is the default theme; set
          data-theme="light" on the html element for light.
        </p>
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

/** Inline Markdown from our own files (code spans, bold), as HTML. */
function Inline({ markdown }: { markdown: string }) {
  return <span dangerouslySetInnerHTML={{ __html: marked.parseInline(markdown, { async: false }) as string }} />;
}

// Rules are read from AGENTS.md, so this page can't drift from the file agents read.
const agentRules = [...agentsMd.matchAll(/^(\d+)\. (.+)\r?\n\s+Check: (.+)$/gm)].map(([, number, rule, check]) => ({
  number: Number(number),
  rule,
  // In AGENTS.md the check follows "Check:", so it may start lowercase; here it starts its own line.
  check: check.replace(/^[a-z]/, (letter) => letter.toUpperCase()),
}));
const agentWorkflow = agentsMd.split(/^## Working in this repo\s*$/m)[1]?.trim() ?? '';

function Rules() {
  // In the order AGENTS.md numbers them, whatever order they are written in.
  const ordered = [...agentRules].sort((a, b) => a.number - b.number);
  return (
    <>
      <PageHead
        eyebrow="Start"
        title="Rules for agents"
        lede={`${agentRules.length} rules from AGENTS.md. Each one names the check that enforces it, so an agent can't quietly break it.`}
      />
      {/* An ordered list, so screen readers announce each rule's number; the visible number is decoration. */}
      <ol className="docs-rules" role="list">
        {ordered.map((rule) => (
          <Card as="li" key={rule.number}>
            <div className="docs-rule">
              <span className="docs-rule__number lgd-tabular" aria-hidden="true">
                {String(rule.number).padStart(2, '0')}
              </span>
              <div className="docs-rule__text">
                <p className="lgd-strong">
                  <Inline markdown={rule.rule} />
                </p>
                <p className="docs-rule__check">
                  <span className="docs-rule__label">Checked by</span>
                  <Inline markdown={rule.check} />
                </p>
              </div>
            </div>
          </Card>
        ))}
      </ol>
      {agentWorkflow ? (
        <Section heading="Working in this repo">
          <Prose markdown={agentWorkflow} />
        </Section>
      ) : null}
    </>
  );
}

// Releases are read from CHANGELOG.md: "## 0.1.0 (unreleased)", an intro, then "- **Area:** what changed".
const releases = changelogMd
  .split(/^## /m)
  .slice(1)
  .map((block) => {
    const [headingLine, ...rest] = block.split(/\r?\n/);
    const body = rest.join('\n');
    const status = /\(([^)]+)\)/.exec(headingLine)?.[1];
    const items = [...body.matchAll(/^- \*\*(.+?):\*\* ([\s\S]*?)(?=^- |(?![\s\S]))/gm)].map(([, area, text]) => ({
      area,
      text: text
        .replace(/\s*\n\s*/g, ' ')
        .trim()
        .replace(/^[a-z]/, (letter) => letter.toUpperCase()),
    }));
    const intro = body.split(/^- /m)[0].trim();
    return { version: headingLine.replace(/\s*\(.*\)\s*$/, '').trim(), status, intro, items };
  });

function Changelog() {
  return (
    <>
      <PageHead eyebrow="Start" title="Changelog" lede="What changed in each release, newest first." />
      {releases.map((release) => (
        <Section key={release.version} heading={`Version ${release.version}`}>
          <div className="docs-row">
            {release.status ? <Tag>{release.status.replace(/^\w/, (c) => c.toUpperCase())}</Tag> : null}
            {release.intro ? <p>{release.intro}</p> : null}
          </div>
          <ul className="docs-changes" role="list">
            {release.items.map((item) => (
              <Card as="li" key={item.area}>
                <h3 className="lgd-strong">{item.area}</h3>
                <p>
                  <Inline markdown={item.text} />
                </p>
              </Card>
            ))}
          </ul>
        </Section>
      ))}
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
        <p>Red is critical or failed. Yellow is caution. Green is a goal reached. Orange, the Dreamcast orange of legendary loot, marks things you can press. Everything else is neutral.</p>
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

const BACKDROPS: ReadonlyArray<{ pattern: 'spiral' | 'rings' | 'waves' | 'clouds' | 'rain'; name: string; about: string }> = [
  { pattern: 'spiral', name: 'Spiral', about: 'Three arms turn slowly around a calm centre. The default, and the most like an orbit.' },
  { pattern: 'rings', name: 'Rings', about: 'Rings ripple out from the centre, like a signal going out. Good for anything about reach or scale.' },
  { pattern: 'waves', name: 'Waves', about: 'Horizontal bands drift and bend. The calmest pattern, and the easiest to read text over.' },
  { pattern: 'clouds', name: 'Clouds', about: 'Soft noise rolls sideways. Organic rather than geometric, for data and AI products.' },
  { pattern: 'rain', name: 'Rain', about: 'Columns of pixels fall at their own speeds. The most technical look, for developer tools and logs.' },
];

function Backdrops() {
  return (
    <>
      <PageHead
        eyebrow="Foundations"
        title="Backdrops"
        lede="Quiet, moving pixel fields for hero banners and first-run screens. Each one draws only in the page and border colours, holds still for reduced motion, and needs nothing but React."
      />
      <Section heading="Using one">
        <p>
          Pass a backdrop to a Hero. Set <code>center</code> to where your text sits, so the busiest pixels stay
          clear of it.
        </p>
        <Code label="Hero with a backdrop">
          {`import { DitherBackdrop, Hero } from '@legend-ui/react';

<Hero
  title="Every resource gets an owner"
  backdrop={<DitherBackdrop pattern="rings" center={[0.3, 0.5]} />}
/>`}
        </Code>
      </Section>
      {BACKDROPS.map((backdrop) => (
        <Section key={backdrop.pattern} heading={backdrop.name}>
          <p>{backdrop.about}</p>
          <div className="docs-backdrop-demo docs-backdrop-demo--sample">
            <DitherBackdrop pattern={backdrop.pattern} center={[0.3, 0.5]} />
            <p className="docs-backdrop-demo__title">Every resource gets an owner</p>
          </div>
          <Code label={`${backdrop.name} code`}>{`<DitherBackdrop pattern="${backdrop.pattern}" />`}</Code>
        </Section>
      ))}
      <Section heading="Rules">
        <List
          items={[
            'One backdrop per screen, behind a Hero or an empty first-run screen.',
            'Never behind working screens: lists, forms or anything people scan.',
            'Put the calm centre under the text with center.',
            'Do not tint it. Colour in Legend UI always means something.',
            'Without WebGL it draws nothing, so never put meaning in it.',
          ]}
        />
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
      <PageHead eyebrow={pattern.group} title={pattern.title} lede={pattern.summary} />
      {example ? (
        <Section heading={example.simulated ? 'Simulation' : 'Working example'}>
          <div key={id} className="docs-stage docs-stage--padded">
            {example.render({ open: false, play: true })}
          </div>
        </Section>
      ) : null}
      <Prose markdown={pattern.body} />
    </>
  );
}

/** A guide kept as Markdown at the repo root: its title, its first paragraph as the lede, then the rest. */
function Guide({ markdown }: { markdown: string }) {
  const [, title = '', lede = '', body = ''] = /^# (.+)\r?\n\r?\n(.+)\r?\n([\s\S]*)$/.exec(markdown) ?? [];
  return (
    <>
      <PageHead eyebrow="Foundations" title={title} lede={lede} />
      <Prose markdown={body} />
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
      <div className="docs-stage">
        <OwnershipScreen as="div" />
      </div>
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
  if (area === 'changelog') return { title: 'Changelog', content: <Changelog /> };
  if (area === 'tokens') return { title: 'Tokens', content: <Tokens /> };
  if (area === 'backdrops') return { title: 'Backdrops', content: <Backdrops /> };
  if (area === 'writing') return { title: 'Writing', content: <Guide markdown={writingMd} /> };
  if (area === 'motion') return { title: 'Motion', content: <Guide markdown={motionMd} /> };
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
