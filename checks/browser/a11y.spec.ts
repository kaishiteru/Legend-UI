// Accessibility check: axe-core on every example, in dark and light, plus the docs pages themselves.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { variants, visit } from './harness';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} -> ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
}

// One test per theme, so the two run in parallel and each stays well inside the time limit.
for (const theme of ['dark', 'light'] as const) {
  test(`axe finds no violations in any example (${theme})`, async ({ page }) => {
    for (const variant of await variants(page)) {
      if (variant.theme !== theme) continue;
      await visit(page, variant);
      expect.soft(await violations(page), variant.label).toEqual([]);
    }
  });
}

test('every AI-written region carries an AiLabel', async ({ page }) => {
  for (const variant of await variants(page)) {
    if (variant.theme === 'light') continue;
    await visit(page, variant);
    const unlabelled = await page.locator('[data-ai]:not(:has(.lgd-ai-label))').count();
    expect.soft(unlabelled, `${variant.label}: add <AiLabel /> or use <Section ai>`).toBe(0);
  }
});

// There is a docs page for every component and pattern, so each theme is split in two: four tests that run in
// parallel, each well inside the time limit.
for (const theme of ['dark', 'light'] as const) {
  for (const half of [0, 1]) {
    test(`axe finds no violations in the docs pages (${theme}, half ${half + 1} of 2)`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto('/');
      await page.waitForSelector('[data-route]');
      const routes = await page.evaluate(() => window.__LG_ROUTES__ ?? []);
      expect(routes.length).toBeGreaterThan(40);
      for (const route of routes.filter((_, index) => index % 2 === half)) {
        await page.goto(`/?theme=${theme}#/${route}`);
        await page.waitForSelector(`[data-route="${route}"]`);
        expect.soft(await violations(page), `docs ${route} (${theme})`).toEqual([]);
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
