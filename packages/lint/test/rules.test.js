// @vitest-environment node
import { RuleTester } from 'eslint';
import stylelint from 'stylelint';
import { describe, expect, it } from 'vitest';
import plugin from '../index.js';
import plugins, { recommended } from '../stylelint.js';

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const tester = new RuleTester({
  languageOptions: { ecmaVersion: 2022, sourceType: 'module', parserOptions: { ecmaFeatures: { jsx: true } } },
});
const errors = [{ messageId: 'raw' }];

tester.run('no-raw-color', plugin.rules['no-raw-color'], {
  valid: [
    `const a = { color: 'var(--lgd-color-critical)' };`,
    `const route = '#components'; const issue = 'Fixes #123';`,
    `<svg fill="currentColor" />`,
    `const a = { border: 'var(--lgd-border-width) solid transparent' };`,
  ],
  invalid: [
    { code: `const brand = '#a067da';`, errors },
    { code: `const a = { color: 'rgb(255, 0, 0)' };`, errors },
    { code: `const a = { border: '1px solid red' };`, errors },
    { code: `<svg fill="#fff" />`, errors },
    { code: 'const a = { background: `#000` };', errors },
  ],
});

tester.run('spacing-scale', plugin.rules['spacing-scale'], {
  valid: [`<div style={{ gap: 'var(--lgd-space-12)', padding: 0, margin: '0 auto' }} />`, `const a = { width: 10 };`],
  invalid: [
    { code: `<div style={{ padding: 10 }} />`, errors },
    { code: `<div style={{ marginTop: '16px' }} />`, errors },
    { code: `<div style={{ gap: 'var(--lgd-space-12) 6px' }} />`, errors },
  ],
});

tester.run('font-size-roles', plugin.rules['font-size-roles'], {
  valid: [`<p style={{ fontSize: 'var(--lgd-font-size-caption)' }} />`, `<p style={{ font: 'var(--lgd-type-body)' }} />`, `<h1 style={{ font: 'var(--lgd-type-display-wide)' }} />`],
  invalid: [
    { code: `<p style={{ fontSize: 13 }} />`, errors },
    { code: `<p style={{ fontSize: '1rem' }} />`, errors },
    { code: `<p style={{ font: '14px Arial' }} />`, errors },
  ],
});

tester.run('vague-label', plugin.rules['vague-label'], {
  valid: [
    `<Button>Delete 2 volumes</Button>`,
    `<Button>{label}</Button>`,
    `<Button><Icon /> No</Button>`,
    `<p>Yes</p>`,
    `<ConfirmSheet confirmLabel="Delete vol-0a31f2" cancelLabel="Keep it" />`,
  ],
  invalid: [
    { code: `<Button>OK</Button>`, errors: [{ messageId: 'vague' }] },
    { code: `<Button kind="primary">{'Submit'}</Button>`, errors: [{ messageId: 'vague' }] },
    { code: `<LinkButton href="/docs">Click here</LinkButton>`, errors: [{ messageId: 'vague' }] },
    { code: `<ConfirmSheet confirmLabel="Yes" />`, errors: [{ messageId: 'vague' }] },
  ],
});

tester.run('badge-tone', plugin.rules['badge-tone'], {
  valid: [`<Badge tone="critical">Public</Badge>`, `<Badge>Waiting</Badge>`, `<Badge tone={tone}>x</Badge>`],
  invalid: [
    { code: `<Badge tone="info">New</Badge>`, errors: [{ messageId: 'tone' }] },
    { code: `<Badge tone={'purple'}>Beta</Badge>`, errors: [{ messageId: 'tone' }] },
    { code: `<Badge style={{ opacity: 1 }}>x</Badge>`, errors: [{ messageId: 'style' }] },
  ],
});

tester.run('destructive-needs-safety', plugin.rules['destructive-needs-safety'], {
  valid: [
    `<><Button kind="destructive" onClick={ask}>Delete</Button><ConfirmSheet open={asking} title="Delete?" confirmLabel="Delete" onConfirm={run} onCancel={close} /></>`,
    `<><Button kind="destructive" onClick={archive}>Remove</Button><Toast open onUndo={restore} onDismiss={close}>Removed</Toast></>`,
    `<Button kind="primary">Save</Button>`,
  ],
  invalid: [{ code: `<Button kind="destructive" onClick={deleteNow}>Delete</Button>`, errors: [{ messageId: 'unsafe' }] }],
});

tester.run('ai-needs-label', plugin.rules['ai-needs-label'], {
  valid: [`<div data-ai><h2>Summary <AiLabel /></h2><p>{text}</p></div>`, `<Section heading="Summary" ai><p>{text}</p></Section>`],
  invalid: [{ code: `<div data-ai><h2>Summary</h2><p>{text}</p></div>`, errors: [{ messageId: 'unlabelled' }] }],
});

tester.run('known-token', plugin.rules['known-token'], {
  valid: [
    `const a = { color: 'var(--lgd-color-critical)' };`,
    `const fill = { '--_slider-fill': '40%' };`,
    // A prefix being joined to something is not a variable.
    'const name = `--lgd-space-${step}`;',
  ],
  invalid: [
    { code: `const a = { color: 'var(--lgd-color-primary)' };`, errors: [{ messageId: 'unknown' }] },
    { code: `const fill = { '--lgd-slider-fill': '40%' };`, errors: [{ messageId: 'unknown' }] },
  ],
});

tester.run('new-part-needs-label', plugin.rules['new-part-needs-label'], {
  valid: [
    `<NewPart name="signature-pad" job="Let the driver sign for a delivery" why="No component takes freehand drawing"><canvas /></NewPart>`,
    `<NewPart name={name} job={job} why={why} />`,
  ],
  invalid: [
    { code: `<NewPart name="signature-pad" job="Let the driver sign for a delivery" />`, errors: [{ messageId: 'missing' }] },
    { code: `<NewPart name="signature-pad" job="Sign" why="No component takes freehand drawing" />`, errors: [{ messageId: 'vague' }] },
    { code: `<NewPart name="Signature Pad" job="Let the driver sign for a delivery" why="No component takes freehand drawing" />`, errors: [{ messageId: 'name' }] },
  ],
});

const labelled = (inner) => `<NewPart name="signature-pad" job="Let the driver sign for a delivery" why="No component takes freehand drawing">${inner}</NewPart>`;

tester.run('no-unlabelled-part', plugin.rules['no-unlabelled-part'], {
  valid: [
    `<div className="lgd-actions"><Button>Save</Button></div>`,
    labelled(`<canvas className="x-signature__canvas" />`),
    `<NewPart name="signature-pad" job="Let the driver sign for a delivery" why="No component takes freehand drawing" className="x-signature" />`,
    // A value being compared is not a class.
    `<button className={cx('lgd-button', size === 'sm' && 'lgd-button--sm')} />`,
    { code: `<div className="docs-stack" />`, options: [{ allow: ['docs-'] }] },
    // A helper component of the same file, rendered inside a NewPart, is part of it, however deep.
    `function Path() { return <path className="x-star__path" />; }
     function Star() { return <svg className="x-star"><Path /></svg>; }
     const Rating = () => ${labelled('<Star />')};`,
  ],
  invalid: [
    { code: `<div className="signature-pad" />`, errors: [{ messageId: 'unlabelled' }] },
    { code: `<canvas className="x-signature__canvas" />`, errors: [{ messageId: 'outside' }] },
    { code: `<Button className="big-button">Save</Button>`, errors: [{ messageId: 'restyle' }] },
    { code: labelled(`<div className="signature" />`), errors: [{ messageId: 'unlabelled' }] },
    // A helper that is never rendered inside a NewPart is still outside one.
    { code: `function Star() { return <svg className="x-star" />; } const Page = () => <Star />;`, errors: [{ messageId: 'outside' }] },
  ],
});

describe('stylelint rules', () => {
  const lint = async (code) => {
    const { results } = await stylelint.lint({ code, config: { plugins, rules: recommended } });
    return results[0].warnings.map((warning) => warning.rule);
  };

  it('accepts token-only CSS', async () => {
    const css = `.a { color: var(--lgd-color-fg); padding: var(--lgd-space-8) var(--lgd-space-16); margin: 0 auto;
      gap: 0; font: var(--lgd-type-body); font-size: var(--lgd-font-size-heading); background: transparent; }`;
    expect(await lint(css)).toEqual([]);
  });

  it('rejects raw colours', async () => {
    expect(await lint('.a { color: #ff6467; }')).toEqual(['legend/no-raw-color']);
    expect(await lint('.a { background: rgba(0, 0, 0, 0.5); }')).toEqual(['legend/no-raw-color']);
    expect(await lint('.a { border: 1px solid red; }')).toEqual(['legend/no-raw-color']);
  });

  it('rejects a token name that does not exist, used or declared, and suggests real ones', async () => {
    expect(await lint('.a { color: var(--lgd-color-primary); }')).toEqual(['legend/known-token']);
    expect(await lint('.a { --lgd-fill: 40%; }')).toEqual(['legend/known-token']);
    expect(await lint('.a { width: var(--_slider-fill); }')).toEqual([]);
    const { results } = await stylelint.lint({ code: '.a { color: var(--lgd-color-actin); }', config: { plugins, rules: recommended } });
    expect(results[0].warnings[0].text).toContain('--lgd-color-action');
  });

  it('rejects a raw time in a transition or animation, and lets zero and tokens through', async () => {
    expect(await lint('.a { transition: opacity 200ms; }')).toEqual(['legend/motion-tokens']);
    expect(await lint('.a { animation: spin 0.8s linear infinite; }')).toEqual(['legend/motion-tokens']);
    expect(await lint('.a { transition-delay: 1s; }')).toEqual(['legend/motion-tokens']);
    expect(await lint('.a { transition: transform var(--lgd-duration-fast); animation-duration: 0s; }')).toEqual([]);
    expect(await lint('.a { animation: spin var(--lgd-duration-loop) steps(2, start) infinite; }')).toEqual([]);
  });

  it('rejects a selector that looks at the theme or the mode', async () => {
    expect(await lint("[data-theme='consumer'] .a { gap: 0; margin: 0; }")).toEqual(['legend/no-theme-selector']);
    expect(await lint(".a[data-mode='light'] { gap: 0; }")).toEqual(['legend/no-theme-selector']);
    expect(await lint('.a[data-state="open"] { gap: 0; }')).toEqual([]);
  });

  it('rejects spacing off the scale and says what to use', async () => {
    expect(await lint('.a { padding: 10px; }')).toEqual(['legend/spacing-scale']);
    expect(await lint('.a { margin-top: var(--lgd-space-12); gap: 6px 8px; }')).toEqual(['legend/spacing-scale']);
    const { results } = await stylelint.lint({ code: '.a { gap: 10px; }', config: { plugins, rules: recommended } });
    expect(results[0].warnings[0].text).toContain('var(--lgd-space-8)');
  });

  it('rejects font sizes outside the five roles', async () => {
    expect(await lint('.a { font-size: 13px; }')).toEqual(['legend/font-size-roles']);
    expect(await lint('.a { font: 14px/20px Arial; }')).toEqual(['legend/font-size-roles']);
  });
});
