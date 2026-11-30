// Accessibility check: axe-core on every example, in dark and light, plus the docs pages themselves.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { variants, visit } from './harness';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} -> ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
}

test('axe finds no violations in any example, dark or light', async ({ page }) => {
  for (const variant of await variants(page)) {
    await visit(page, variant);
    expect.soft(await violations(page), variant.label).toEqual([]);
  }
});

test('every AI-written region carries an AiLabel', async ({ page }) => {
  for (const variant of await variants(page)) {
    if (variant.theme === 'light') continue;
    await visit(page, variant);
    const unlabelled = await page.locator('[data-ai]:not(:has(.lg-ai-label))').count();
    expect.soft(unlabelled, `${variant.label}: add <AiLabel /> or use <Section ai>`).toBe(0);
  }
});

test('axe finds no violations in the docs pages', async ({ page }) => {
  for (const theme of ['dark', 'light']) {
    for (const tab of ['overview', 'tokens', 'components', 'patterns', 'proof']) {
      await page.goto(`/?theme=${theme}#${tab}`);
      await page.waitForSelector(`#docs-panel-${tab}:not([hidden])`);
      expect.soft(await violations(page), `docs ${tab} (${theme})`).toEqual([]);
    }
  }
});
