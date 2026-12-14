// Focus check: every control is reachable with Tab and shows a focus ring when it gets there.
import { expect, test } from '@playwright/test';
import { THEMES, variants, visit } from './harness';

const CONTROLS = 'a[href], button, input, select, textarea, [tabindex]';

/** Tags every control that Tab should reach and returns how many there are. */
function tagControls(selector: string): number {
  const modal = document.querySelector('dialog[open]');
  const scope = modal ?? document.body;
  let count = 0;
  const radioGroups = new Set<string>();
  for (const el of scope.querySelectorAll<HTMLElement>(selector)) {
    const box = el.getBoundingClientRect();
    const disabled = (el as HTMLButtonElement).disabled === true;
    if (el.tabIndex < 0 || disabled || box.width === 0 || box.height === 0) continue;
    if (!modal && el.closest('dialog')) continue;
    // Tab reaches a radio group once; arrow keys move inside it.
    if (el instanceof HTMLInputElement && el.type === 'radio') {
      if (radioGroups.has(el.name)) continue;
      radioGroups.add(el.name);
      el.dataset.lgRadioGroup = el.name;
    }
    el.dataset.lgControl = String((count += 1));
  }
  return count;
}

/** Describes the focused element and whether a focus indicator is drawn on it or around it. */
function focused() {
  const el = document.activeElement as HTMLElement | null;
  if (!el || el === document.body) return null;
  const ringed = (node: Element | null) => {
    if (!node) return false;
    const style = getComputedStyle(node);
    return style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2;
  };
  const radio = el instanceof HTMLInputElement && el.type === 'radio' ? el.name : null;
  const tagged = radio
    ? document.querySelector<HTMLElement>(`[data-lg-radio-group="${CSS.escape(radio)}"]`)?.dataset.lgControl
    : el.dataset.lgControl;
  return {
    control: tagged ?? null,
    // The ring may sit on a wrapper, as it does for TextArea, or on the box around that, as it does for ChatInput.
    ring: ringed(el) || ringed(el.parentElement) || ringed(el.parentElement?.parentElement ?? null),
    name: `<${el.tagName.toLowerCase()} class="${el.className}">`,
  };
}

// One test per theme and mode, so they run in parallel and each stays well inside the time limit. The default theme
// runs in both modes; the others in light, since a focus ring is drawn the same way whatever its colour.
const RUNS = THEMES.flatMap((theme) => (theme === 'techie' ? (['dark', 'light'] as const) : (['light'] as const)).map((mode) => ({ theme, mode })));
for (const { theme, mode } of RUNS) {
  test(`every control is reachable by keyboard and shows a focus ring (${theme}, ${mode})`, async ({ page }) => {
    for (const variant of await variants(page, theme)) {
      if (variant.mode !== mode) continue;
      await visit(page, variant);
      const expected = await page.evaluate(tagControls, CONTROLS);
      // Start from a known place: nothing focused.
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

      const reached = new Set<string>();
      for (let presses = 0; presses < expected + 5 && reached.size < expected; presses += 1) {
        await page.keyboard.press('Tab');
        const now = await page.evaluate(focused);
        if (!now) continue;
        if (now.control) reached.add(now.control);
        expect.soft(now.ring, `${variant.label}: ${now.name} shows no focus ring`).toBe(true);
      }
      expect.soft(reached.size, `${variant.label}: Tab reached ${reached.size} of ${expected} controls`).toBe(expected);
    }
  });
}
