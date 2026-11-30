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
