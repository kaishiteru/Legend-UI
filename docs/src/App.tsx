import { Coffee as CoffeeIcon, List as MenuIcon } from '@phosphor-icons/react';
import { marked } from 'marked';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  DitherBackdrop,
  GlowBackdrop,
  PathBackdrop,
  Field,
  Hero,
  LeadList,
  LeadRow,
  LinkButton,
  Meter,
  Note,
  Page,
  PageHead,
  SearchBar,
  Section,
  Segments,
  Select,
  Sheet,
  SideNav,
  Tag,
} from '@legendui/react';
import { themes, tokens, type ThemeName } from '@legendui/core/tokens';
import agentsMd from '../../AGENTS.md?raw';
import changelogMd from '../../CHANGELOG.md?raw';
import motionMd from '../../motion.md?raw';
import themesMd from '../../themes.md?raw';
import writingMd from '../../writing.md?raw';
import { Playground } from './Playground';
import { CATEGORIES, COFFEE_URL, PATTERN_SOURCES, kebab, manifests, navSections, patterns, routes, type Manifest } from './data';
import { exampleById, moreExamplesFor } from './examples';
import { OwnershipScreen } from './proof/OwnershipScreen';

declare global {
  interface Window {
    __LG_ROUTES__?: string[];
  }
}

export const MODES = ['dark', 'light'] as const;
type Mode = (typeof MODES)[number];
const MODE_OPTIONS: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
];
/** In the order they are offered: the default, then the quieter one, then the softer one. */
const THEME_ORDER: ReadonlyArray<{ value: ThemeName; label: string; feel: string }> = [
  { value: 'techie', label: 'Techie', feel: 'An instrument. Outlines, square corners, condensed capitals in a hero, and orange for what you can press.' },
  { value: 'enterprise', label: 'Enterprise', feel: 'Precise and quiet. One grotesque sans with tight titles, labels as written, one 6px corner, and a black or white primary button.' },
  { value: 'consumer', label: 'Consumer', feel: 'Light and airy. Light-weight type with tight titles, black text on white, one vivid purple for actions, and cards on a faint shadow.' },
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

// The home page title names the kind of app each theme is for.
const HOME_TITLE: Record<ThemeName, string> = {
  techie: 'A legendary UI kit for technical tools',
  enterprise: 'A legendary UI kit for business apps',
  consumer: 'A legendary UI kit for day-to-day apps',
};

function GettingStarted({ theme }: { theme: ThemeName }) {
  return (
    <>
      <Hero
        eyebrow="Legend UI 0.1"
        title={HOME_TITLE[theme]}
        lede="For infrastructure, developer tools, data and AI products, and for the agents that build them."
        backdrop={
          theme === 'enterprise' ? (
            <PathBackdrop pattern="flow" center={[0.3, 0.45]} />
          ) : theme === 'consumer' ? (
            <GlowBackdrop />
          ) : (
            <DitherBackdrop center={[0.3, 0.45]} />
          )
        }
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
            <LeadRow lead="Instrument">Tabular numbers, one hidden grid, and the facts first.</LeadRow>
            <LeadRow lead="Three themes">Techie, enterprise and consumer, each in dark and light. One set of components; a theme changes only token values.</LeadRow>
            <LeadRow lead="Honest AI">AI content is labelled and shows its sources and confidence. An agent acts only inside limits a person set.</LeadRow>
            <LeadRow lead="Safe">Confirm what can't be taken back. Offer Undo for what can.</LeadRow>
            <LeadRow lead="Agent friendly">The rules are machine-readable and enforced by checks.</LeadRow>
          </LeadList>
        </Card>
      </Section>
      <Section heading="Install">
        <Code label="Install commands">
          {`npm install @legendui/react @legendui/core @phosphor-icons/react\n\n# or copy the source into your app\nnpx @legendui/cli add button card page`}
        </Code>
        <Code label="Setup code">
          {`import '@legendui/core/legend.css';\nimport '@legendui/react/styles.css';\nimport { Button } from '@legendui/react';`}
        </Code>
      </Section>
      <Section heading="Pick a theme">
        <p>
          Set data-theme and data-mode on the html element, or on any part of a page to change just that part. Techie and dark are
          the defaults; data-mode="auto" follows the person's system setting.
        </p>
        <Code label="Theme and mode">{`<html data-theme="enterprise" data-mode="light">`}</Code>
        <Card flush>
          <LeadList>
            <LeadRow lead="Techie">
              Outlined like an instrument: square corners, charts told apart by pattern, an orange action colour. Manrope, with Saira
              Semi Condensed for page and hero titles.
            </LeadRow>
            <LeadRow lead="Enterprise">
              Quiet and dense: filled controls and charts, 6px corners, deep navy in dark, a blue for links. Geist, and Geist Mono for
              code.
            </LeadRow>
            <LeadRow lead="Consumer">
              Light and open: filled controls and charts, soft corners, a vivid purple, cards on a faint shadow. Atkinson Hyperlegible Next, for the easiest reading.
            </LeadRow>
          </LeadList>
        </Card>
      </Section>
      <Section heading="Load the fonts">
        <p>
          The kit never bundles a font. Load the families of the theme you use, in these weights; anything missing falls back to the
          system font.
        </p>
        <Code label="Fonts for techie">
          {`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700&family=Saira+Semi+Condensed:wght@700&display=swap" />`}
        </Code>
        <Code label="Fonts for enterprise">
          {`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap" />`}
        </Code>
        <Code label="Fonts for consumer">
          {`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;600&family=Hanken+Grotesk:wght@600&display=swap" />`}
        </Code>
        <p>
          <a href="#/themes">Themes</a> has what each theme changes, and how to use it well.
        </p>
      </Section>
      <Section heading="Licence">
        <p>
          Legend UI was created by Kai Ho and is free to use under the{' '}
          <a href="https://polyformproject.org/licenses/shield/1.0.0">PolyForm Shield licence</a>. Use it, change it and ship it in your own
          products, paid ones included. You may not use it to make a product that competes with Legend UI, such as another
          UI kit or design system. Keep the notice "Copyright (c) 2026 Kai Ho" and the licence with any copy of the code.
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
      <p className="lgd-detail">
        Created by Kai Ho. <a href="https://polyformproject.org/licenses/shield/1.0.0">PolyForm Shield licence</a>.
      </p>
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
// The reading order sits between the title and the first rule; the guidance sections follow the rules.
// Its first two sentences say what the page lede already says, so they are left out here.
const agentIntro = (/^# .+\r?\n([\s\S]*?)^1\. /m.exec(agentsMd)?.[1].trim() ?? '').replace(/^Thirteen rules\. Each one names the check that enforces it\.\s*/, '');
const agentSections = agentsMd
  .split(/^## /m)
  .slice(1)
  .map((block) => {
    const [heading, ...body] = block.split(/\r?\n/);
    return { heading: heading.trim(), body: body.join('\n').trim() };
  });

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
      {agentIntro ? (
        <Section heading="Read in this order">
          <Prose markdown={agentIntro} />
        </Section>
      ) : null}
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
      {agentSections.map((section) => (
        <Section key={section.heading} heading={section.heading}>
          <Prose markdown={section.body} />
        </Section>
      ))}
    </>
  );
}

// Read from CHANGELOG.md: a line about the version, then "## 13 December 2026" and one "- " line per change.
const changelogIntro = changelogMd.split(/^## /m)[0].replace(/^# .*$/m, '').trim();
const changeDays = changelogMd
  .split(/^## /m)
  .slice(1)
  .map((block) => {
    const [date, ...rest] = block.split(/\r?\n/);
    return { date: date.trim(), items: rest.filter((line) => line.startsWith('- ')).map((line) => line.slice(2).trim()) };
  });

function Changelog() {
  return (
    <>
      <PageHead eyebrow="Start" title="Changelog" lede={changelogIntro} />
      {changeDays.map((day) => (
        <Section key={day.date} heading={day.date}>
          <div className="docs-prose">
            <ul>
              {day.items.map((item) => (
                <li key={item}>
                  <Inline markdown={item} />
                </li>
              ))}
            </ul>
          </div>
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
        <p>
          Red is critical or failed. Yellow is caution. Green is a goal reached. The action colour marks things you can press: orange in
          techie, black or white in enterprise, violet-blue in consumer. Everything else is neutral. The swatches show the theme and mode
          chosen in the navigation.
        </p>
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

const PATH_BACKDROPS: ReadonlyArray<{ pattern: 'flow' | 'crossing' | 'waves' | 'orbits'; name: string; about: string }> = [
  { pattern: 'flow', name: 'Flow', about: 'A fan of fine curves sweeps across from left to right. The default, and the calmest of the four.' },
  { pattern: 'crossing', name: 'Crossing', about: 'Two fans sweep in from both sides and cross. The fullest pattern, for a home page or a launch.' },
  { pattern: 'waves', name: 'Waves', about: 'Stacked lines rise and fall a little out of step, like a set of signals over time.' },
  { pattern: 'orbits', name: 'Orbits', about: 'Wide ellipses circle the calm centre. Good for anything about a centre and what depends on it.' },
];

function Backdrops() {
  return (
    <>
      <PageHead
        eyebrow="Foundations"
        title="Backdrops"
        lede="Quiet, moving fields of pixels or lines for hero banners and first-run screens. Each one draws only in neutral colours, holds still for reduced motion, and needs nothing but React."
      />
      <Section heading="Using one">
        <p>
          Pass a backdrop to a Hero. Set <code>center</code> to where your text sits, so the busiest pixels stay
          clear of it.
        </p>
        <Code label="Hero with a backdrop">
          {`import { DitherBackdrop, Hero } from '@legendui/react';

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
      <Section heading="Path backdrops">
        <p>
          Fine curved lines that drift slowly, in the border-strong colour, fading out around <code>center</code>. They are
          drawn in SVG and moved by CSS, so they need no WebGL. Smooth lines suit the enterprise theme, which uses Flow on its
          home page; pixels suit techie.
        </p>
      </Section>
      {PATH_BACKDROPS.map((backdrop) => (
        <Section key={backdrop.pattern} heading={backdrop.name}>
          <p>{backdrop.about}</p>
          <div className="docs-backdrop-demo docs-backdrop-demo--sample">
            <PathBackdrop pattern={backdrop.pattern} center={[0.3, 0.5]} />
            <p className="docs-backdrop-demo__title">Every resource gets an owner</p>
          </div>
          <Code label={`${backdrop.name} path code`}>{`<PathBackdrop pattern="${backdrop.pattern}" />`}</Code>
        </Section>
      ))}
      <Section heading="Glow backdrop">
        <p>
          A soft glow rises from the foot of the banner, and nothing moves. Its colour is the backdrop-glow token: a faint purple
          in consumer, which uses it on its home page. In techie and enterprise the token is the page colour, so the glow does not
          show.
        </p>
        <div className="docs-backdrop-demo docs-backdrop-demo--sample">
          <GlowBackdrop />
          <p className="docs-backdrop-demo__title">Every resource gets an owner</p>
        </div>
        <Code label="Glow backdrop code">{`<GlowBackdrop />`}</Code>
      </Section>
      <Section heading="Rules">
        <List
          items={[
            'One backdrop per screen, behind a Hero or an empty first-run screen.',
            'Never behind working screens: lists, forms or anything people scan.',
            'Put the calm centre under the text with center.',
            'Do not tint a backdrop yourself. Its colours come from the theme, because colour in Legend UI always means something.',
            'Never put meaning in it: a DitherBackdrop draws nothing without WebGL, and every backdrop holds still for reduced motion.',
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
      {moreExamplesFor(manifest.name).map((example) => (
        <Section key={example.id} heading={example.title}>
          <div className="docs-stage docs-stage--framed">
            <div className="docs-preview">{example.render({ open: false })}</div>
          </div>
        </Section>
      ))}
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
  const source = PATTERN_SOURCES[pattern.group];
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
      {source ? (
        <Section heading="Credit">
          <p>
            This pattern is based on the <a href={source.href}>{source.name}</a> collected by{' '}
            <a href="https://aiuxplayground.com/">AI UX Playground</a>. The words, the example and the components here are Legend UI's.
          </p>
        </Section>
      ) : null}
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

/** The same small screen, so the only thing that differs between the three is the theme. */
function ThemeSample({ theme }: { theme: (typeof THEME_ORDER)[number] }) {
  return (
    <div className="docs-theme" data-theme={theme.value}>
      <div className="docs-theme__head">
        <h3 className="docs-theme__title">{theme.label}</h3>
        <p>{theme.feel}</p>
      </div>
      <Card title="vol-0a31f2">
        <p className="lgd-detail">500 GB, not attached for 41 days.</p>
        <Meter label="Used" value={12} valueText="12%" />
        <Field label="Owner" defaultValue="platform-team" />
        {/* One primary button per sample: each sample stands for a view of its own. */}
        <div className="docs-theme__actions">
          <Button kind="primary">Keep the volume</Button>
          <Button>Ask the owner</Button>
        </div>
      </Card>
      <Note tone="caution" title="Costs $412 a month">
        Nothing has read from it since 3 March.
      </Note>
    </div>
  );
}

function Themes() {
  const [, title = '', lede = '', body = ''] = /^# (.+)\r?\n\r?\n(.+)\r?\n([\s\S]*)$/.exec(themesMd) ?? [];
  return (
    <>
      <PageHead eyebrow="Foundations" title={title} lede={lede} />
      <Section heading="The three themes">
        <p>One screen, three times. Each copy sets data-theme on its own wrapper, and follows the mode chosen in the navigation.</p>
        <div className="docs-themes">
          {THEME_ORDER.filter((theme) => themes.includes(theme.value)).map((theme) => (
            <ThemeSample key={theme.value} theme={theme} />
          ))}
        </div>
      </Section>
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

function pageFor(route: string, theme: ThemeName): { title: string; content: ReactNode } {
  const [area, id] = route.split('/');
  if (area === 'components') {
    const manifest = manifests.find((item) => kebab(item.name) === id)!;
    return { title: manifest.name, content: <ComponentPage manifest={manifest} /> };
  }
  if (area === 'patterns') return { title: patterns.find((item) => item.id === id)!.title, content: <PatternPage id={id} /> };
  if (area === 'rules') return { title: 'Rules for agents', content: <Rules /> };
  if (area === 'changelog') return { title: 'Changelog', content: <Changelog /> };
  if (area === 'tokens') return { title: 'Tokens', content: <Tokens /> };
  if (area === 'themes') return { title: 'Themes', content: <Themes /> };
  if (area === 'backdrops') return { title: 'Backdrops', content: <Backdrops /> };
  if (area === 'writing') return { title: 'Writing', content: <Guide markdown={writingMd} /> };
  if (area === 'motion') return { title: 'Motion', content: <Guide markdown={motionMd} /> };
  if (area === 'proof') return { title: 'Ownership flow', content: <Proof /> };
  return { title: 'Getting started', content: <GettingStarted theme={theme} /> };
}

interface NavigationProps {
  route: string;
  theme: ThemeName;
  mode: Mode;
  onTheme: (theme: ThemeName) => void;
  onMode: (mode: Mode) => void;
  onNavigate: () => void;
}

function Navigation({ route, theme, mode, onTheme, onMode, onNavigate }: NavigationProps) {
  const [query, setQuery] = useState('');
  const wanted = query.trim().toLowerCase();
  const sections = navSections
    .map((section) => ({ ...section, items: section.items.filter((item) => item.label.toLowerCase().includes(wanted)) }))
    .filter((section) => section.items.length > 0);
  return (
    <div className="docs-nav">
      {/* Search, theme and mode stay put on desktop; only the list of pages under them scrolls. */}
      <div className="docs-nav__tools">
        <SearchBar label="Search the docs" value={query} onChange={setQuery} />
        <Select label="Theme" value={theme} onChange={(event) => onTheme(event.target.value as ThemeName)}>
          {THEME_ORDER.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <div>
          <Segments label="Mode" options={MODE_OPTIONS} value={mode} onChange={onMode} />
        </div>
      </div>
      <div className="docs-nav__list">
        {sections.length > 0 ? (
          <SideNav label="Documentation" sections={sections} current={`#/${route}`} onNavigate={onNavigate} />
        ) : (
          <p role="status">No page matches "{query}".</p>
        )}
        <p className="docs-nav__credit">
          Created by Kai Ho. <a href="https://polyformproject.org/licenses/shield/1.0.0">PolyForm Shield licence</a>.
        </p>
      </div>
    </div>
  );
}

export function App({ initialTheme, initialMode }: { initialTheme: ThemeName; initialMode: Mode }) {
  const [route, setRoute] = useState(currentRoute);
  const [theme, setTheme] = useState<ThemeName>(initialTheme);
  const [mode, setMode] = useState<Mode>(initialMode);
  const [menuOpen, setMenuOpen] = useState(false);
  const content = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  const page = pageFor(route, theme);

  useEffect(() => {
    window.__LG_ROUTES__ = routes;
    const onHashChange = () => setRoute(currentRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.mode = mode;
    try {
      localStorage.setItem('legend-theme', theme);
      localStorage.setItem('legend-mode', mode);
    } catch {
      // Storage can be blocked; the theme and mode still apply for this visit.
    }
  }, [theme, mode]);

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
    <Navigation route={route} theme={theme} mode={mode} onTheme={setTheme} onMode={setMode} onNavigate={() => setMenuOpen(false)} />
  );

  return (
    <div className="docs-shell">
      <button type="button" className="docs-skip" onClick={() => content.current?.focus()}>
        Skip to content
      </button>
      {COFFEE_URL ? (
        <div className="docs-coffee">
          <LinkButton kind="primary" href={COFFEE_URL} target="_blank" rel="noopener noreferrer" aria-label="Buy me a coffee, on PayPal">
            <CoffeeIcon aria-hidden="true" />
            <span className="docs-coffee__label">Buy me a coffee</span>
          </LinkButton>
        </div>
      ) : null}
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
