import { marked } from 'marked';
import { useEffect, useState } from 'react';
import { Card, Field, LeadList, LeadRow, Page, PageHead, Section, Segments, TabPanel, Tabs } from '@legend-ui/react';
import { tokens } from '@legend-ui/core/tokens';
import agentsMd from '../../AGENTS.md?raw';
import { exampleById, exampleFor } from './examples';
import { OwnershipScreen } from './proof/OwnershipScreen';

interface Manifest {
  name: string;
  purpose: string;
  import: string;
  add: string;
  props: Array<{ name: string; type: string; required: boolean; default?: string; description?: string }>;
  whenToUse: string[];
  whenNotToUse: string[];
  accessibility: string[];
  example: string;
  mistake: string;
}

const manifests = Object.values(
  import.meta.glob<Manifest>('../../manifests/*.json', { eager: true, import: 'default' }),
).sort((a, b) => a.name.localeCompare(b.name));

const patternFiles = import.meta.glob<string>('../../patterns/*.md', { eager: true, query: '?raw', import: 'default' });
const patterns = Object.entries(patternFiles)
  .map(([path, text]) => {
    const id = path.split('/').pop()!.replace(/\.md$/, '');
    const title = /^# (.+)$/m.exec(text)?.[1] ?? id;
    return { id, title, body: text.replace(/^# .+$/m, '').replace(/## Example[\s\S]*$/, '') };
  })
  .sort((a, b) => a.title.localeCompare(b.title));

const TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'tokens', label: 'Tokens' },
  { value: 'components', label: 'Components' },
  { value: 'patterns', label: 'Patterns' },
  { value: 'proof', label: 'Proof' },
];

type Theme = 'dark' | 'light';
const THEMES: ReadonlyArray<{ value: Theme; label: string }> = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
];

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

function Overview() {
  return (
    <>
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
      <Section heading="The rules">
        <Prose markdown={agentsMd.replace(/^# .+$/m, '')} />
      </Section>
    </>
  );
}

function Tokens() {
  const entries = Object.entries(tokens);
  const colors = entries.filter(([name]) => name.startsWith('color.'));
  const group = (prefix: string) => entries.filter(([name]) => name.startsWith(`${prefix}.`));
  return (
    <>
      <Section heading="Colour">
        <p>Red is critical or failed. Amber is caution. Green is a goal reached. Purple marks things you can press. Everything else is neutral.</p>
        <Card flush>
          <LeadList>
            {colors.map(([name, token]) => (
              <LeadRow
                key={name}
                lead={<span className="docs-swatch" style={{ background: `var(${token.var})` }} />}
              >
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
                <span style={{ font: `var(${token.var})` }}>
                  {'description' in token ? token.description : ''}
                </span>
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

function Components() {
  const [query, setQuery] = useState('');
  const shown = manifests.filter((m) => `${m.name} ${m.purpose}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <Field label="Find a component" hideLabel type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      {shown.length === 0 ? <p>No component matches "{query}".</p> : null}
      {shown.map((manifest) => {
        const example = exampleFor(manifest.name);
        return (
          <Section key={manifest.name} heading={manifest.name}>
            <p>{manifest.purpose}</p>
            {example ? <Card>{example.render({ open: false })}</Card> : null}
            <Code label={`${manifest.name} example code`}>{manifest.example}</Code>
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
                <LeadRow lead="Use when">
                  <List items={manifest.whenToUse} />
                </LeadRow>
                <LeadRow lead="Avoid">
                  <List items={manifest.whenNotToUse} />
                </LeadRow>
                <LeadRow lead="Accessibility">
                  <List items={manifest.accessibility} />
                </LeadRow>
                <LeadRow lead="Copy in">
                  <code>{manifest.add}</code>
                </LeadRow>
              </LeadList>
            </Card>
            <p>A common mistake:</p>
            <Code label={`${manifest.name} common mistake`}>{manifest.mistake}</Code>
          </Section>
        );
      })}
    </>
  );
}

function Patterns() {
  return (
    <>
      {patterns.map((pattern) => {
        const example = exampleById(`pattern-${pattern.id}`);
        return (
          <Section key={pattern.id} heading={pattern.title}>
            <Prose markdown={pattern.body} />
            {example ? <Card>{example.render({ open: false })}</Card> : null}
          </Section>
        );
      })}
    </>
  );
}

export function App({ initialTheme }: { initialTheme: Theme }) {
  const fromHash = () => {
    const hash = location.hash.slice(1);
    return TABS.some((item) => item.value === hash) ? hash : 'overview';
  };
  const [tab, setTab] = useState(fromHash);
  const [theme, setTheme] = useState<Theme>(initialTheme);

  // Follow links and the back button.
  useEffect(() => {
    const onHashChange = () => setTab(fromHash());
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

  useEffect(() => {
    history.replaceState(null, '', `#${tab}`);
  }, [tab]);

  return (
    <Page>
      <div className="docs-top">
        <PageHead
          eyebrow="Legend UI 0.1"
          title="A calm UI kit for technical tools"
          lede="For infrastructure, developer tools, data and AI products, and for the agents that build them."
        />
        <div>
          <Segments label="Theme" options={THEMES} value={theme} onChange={setTheme} />
        </div>
      </div>
      <Tabs id="docs" label="Documentation" items={TABS} value={tab} onChange={setTab} />
      <TabPanel tabsId="docs" value="overview" selected={tab === 'overview'} className="docs-panel">
        <Overview />
      </TabPanel>
      <TabPanel tabsId="docs" value="tokens" selected={tab === 'tokens'} className="docs-panel">
        <Tokens />
      </TabPanel>
      <TabPanel tabsId="docs" value="components" selected={tab === 'components'} className="docs-panel">
        <Components />
      </TabPanel>
      <TabPanel tabsId="docs" value="patterns" selected={tab === 'patterns'} className="docs-panel">
        <Patterns />
      </TabPanel>
      <TabPanel tabsId="docs" value="proof" selected={tab === 'proof'} className="docs-panel">
        <p>
          The ownership flow, rebuilt on Legend UI alone. Open a resource to see the AI suggestion and its evidence,
          or select rows for bulk actions.
        </p>
        <Card flush>
          <OwnershipScreen as="div" />
        </Card>
      </TabPanel>
    </Page>
  );
}
