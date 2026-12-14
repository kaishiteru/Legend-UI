// Accessibility check: axe-core on every example, in dark and light, plus the docs pages themselves.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { THEMES, variants, visit } from './harness';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} -> ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
}

// One test per theme and mode, so they run in parallel and each stays well inside the time limit.
for (const theme of THEMES) {
  for (const mode of ['dark', 'light'] as const) {
    test(`axe finds no violations in any example (${theme}, ${mode})`, async ({ page }) => {
      for (const variant of await variants(page, theme)) {
        if (variant.mode !== mode) continue;
        await visit(page, variant);
        expect.soft(await violations(page), variant.label).toEqual([]);
      }
    });
  }
}

test('every AI-written region carries an AiLabel', async ({ page }) => {
  for (const variant of await variants(page)) {
    if (variant.mode === 'light') continue;
    await visit(page, variant);
    const unlabelled = await page.locator('[data-ai]:not(:has(.lgd-ai-label))').count();
    expect.soft(unlabelled, `${variant.label}: add <AiLabel /> or use <Section ai>`).toBe(0);
  }
});

// There is a docs page for every component and pattern, so each mode is split in three: six tests that run in
// parallel, each well inside the time limit. The docs pages run in the default theme; the examples above cover the rest.
for (const mode of ['dark', 'light'] as const) {
  for (const part of [0, 1, 2]) {
    test(`axe finds no violations in the docs pages (${mode}, part ${part + 1} of 3)`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto('/');
      await page.waitForSelector('[data-route]');
      const routes = await page.evaluate(() => window.__LG_ROUTES__ ?? []);
      expect(routes.length).toBeGreaterThan(40);
      for (const route of routes.filter((_, index) => index % 3 === part)) {
        await page.goto(`/?mode=${mode}#/${route}`);
        await page.waitForSelector(`[data-route="${route}"]`);
        expect.soft(await violations(page), `docs ${route} (${mode})`).toEqual([]);
      }
    });
  }
}

test('the docs navigation works on a phone', async ({ page }) => {
  await page.goto('/#/components/button');
  await page.getByRole('button', { name: 'Menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Legend UI' });
  expect.soft(await violations(page), 'docs menu open').toEqual([]);
  await menu.getByRole('link', { name: 'Accordion', exact: true }).click();
  await expect(menu).toBeHidden();
  await expect(page.getByRole('heading', { level: 1, name: 'Accordion' })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, 'the docs page scrolls sideways at 320px').toBeLessThanOrEqual(0);
});
