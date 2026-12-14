import type { Page } from '@playwright/test';

export const THEMES = ['techie', 'enterprise', 'consumer'] as const;
export type Theme = (typeof THEMES)[number];

export interface Variant {
  id: string;
  theme: Theme;
  mode: 'dark' | 'light';
  open: boolean;
  label: string;
  url: string;
}

/** Every example in one theme, in both modes; examples with a sheet or toast are also visited with it open. */
export async function variants(page: Page, theme: Theme = 'techie'): Promise<Variant[]> {
  await page.goto('/?example=__index');
  await page.waitForSelector('[data-lg-ready]');
  const examples = await page.evaluate(() => window.__LG_EXAMPLES__ ?? []);
  if (examples.length === 0) throw new Error('The docs harness listed no examples.');
  const out: Variant[] = [];
  for (const example of examples) {
    for (const mode of ['dark', 'light'] as const) {
      for (const open of example.overlay ? [false, true] : [false]) {
        out.push({
          id: example.id,
          theme,
          mode,
          open,
          label: `${example.id} (${theme}, ${mode}${open ? ', open' : ''})`,
          url: `/?example=${example.id}&theme=${theme}&mode=${mode}${open ? '&open=1' : ''}`,
        });
      }
    }
  }
  return out;
}

export async function visit(page: Page, variant: Variant) {
  await page.goto(variant.url);
  await page.waitForSelector('[data-lg-ready]');
  await page.evaluate(() => document.fonts.ready);
  // An "open" variant that shows no layer would quietly test the closed state twice.
  if (variant.open && (await page.locator('dialog[open], .lgd-toast').count()) === 0) {
    throw new Error(`${variant.label}: asked for the open state, but no sheet or toast is showing.`);
  }
}

declare global {
  interface Window {
    __LG_EXAMPLES__?: Array<{ id: string; overlay: boolean; page: boolean }>;
  }
}
