// Spacing check: nothing off the 4px scale, no doubled gaps, left edges line up, the lead column holds,
// controls are at least 44px, one primary button per view, and nothing overflows at 320px.
import { expect, test, type Page } from '@playwright/test';
import { variants, visit } from './harness';

/** Runs in the page. Returns one plain-words problem per finding. */
function audit(): string[] {
  const SCALE = [0, 4, 8, 12, 16, 24, 32];
  const problems: string[] = [];
  const describe = (el: Element) => `<${el.tagName.toLowerCase()}${el.className ? ` class="${el.className}"` : ''}>`;
  const visible = (el: Element) => {
    const box = el.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && getComputedStyle(el).visibility !== 'hidden';
  };

  // A modal sheet is its own view: when one is open, only it is on screen for the person.
  const modal = document.querySelector('dialog[open]');
  const scope = modal ?? document.querySelector('[data-lg-ready]')!;
  const elements = [...scope.querySelectorAll('*')].filter(
    (el) => visible(el) && !el.closest('svg') && !el.classList.contains('lg-visually-hidden') && (modal || !el.closest('dialog')),
  );

  for (const el of elements) {
    const style = getComputedStyle(el);
    for (const side of ['top', 'right', 'bottom', 'left']) {
      const padding = parseFloat(style.getPropertyValue(`padding-${side}`));
      if (!SCALE.includes(padding)) problems.push(`${describe(el)} has padding-${side} ${padding}px, which is off the 4px scale`);
      // Gaps belong to the parent, so a child with a margin doubles the gap.
      const margin = parseFloat(style.getPropertyValue(`margin-${side}`));
      if (margin !== 0) problems.push(`${describe(el)} has margin-${side} ${margin}px; use gap on the parent instead`);
    }
    for (const property of ['row-gap', 'column-gap']) {
      const gap = style.getPropertyValue(property);
      if (gap !== 'normal' && !SCALE.includes(parseFloat(gap))) problems.push(`${describe(el)} has ${property} ${gap}, which is off the 4px scale`);
    }
  }

  // One left edge: the direct children of a page column or a section start at the same x.
  for (const parent of scope.querySelectorAll('.lg-page, .lg-section')) {
    const edges = [...parent.children].filter(visible).map((child) => Math.round(child.getBoundingClientRect().left));
    if (new Set(edges).size > 1) problems.push(`${describe(parent)} has children on different left edges: ${[...new Set(edges)].join(', ')}px`);
  }

  // The lead column: text starts 120px from the inside edge of its card.
  for (const text of scope.querySelectorAll('.lg-lead-row__text')) {
    const card = text.closest('.lg-card');
    if (!card || !visible(text)) continue;
    const offset = Math.round(text.getBoundingClientRect().left - card.getBoundingClientRect().left - card.clientLeft);
    if (offset !== 120) problems.push(`${describe(text)} starts ${offset}px from its card edge; the lead column puts it at 120px`);
  }

  // Touch targets.
  for (const control of scope.querySelectorAll('.lg-button, .lg-segment, .lg-tab, .lg-checkbox, .lg-field__input, button.lg-status-tile, .lg-row__link')) {
    if (!visible(control)) continue;
    // A row's link stretches over the whole row, so measure the row.
    const target = control.classList.contains('lg-row__link') ? control.closest('.lg-row')! : control;
    const box = target.getBoundingClientRect();
    if (box.height < 44 || box.width < 44) problems.push(`${describe(control)} is ${Math.round(box.width)}x${Math.round(box.height)}px; targets are at least 44px`);
  }

  // One primary button per view.
  const primaries = [...scope.querySelectorAll('.lg-button--primary')].filter(visible).length;
  if (primaries > 1) problems.push(`${primaries} primary buttons are visible at once; a view has one`);

  // Nothing pushes the page sideways.
  const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (overflow > 0) problems.push(`the page scrolls sideways by ${overflow}px at ${window.innerWidth}px wide`);

  return problems;
}

async function run(page: Page) {
  for (const variant of await variants(page)) {
    if (variant.theme === 'light') continue; // Layout is the same in both themes.
    await visit(page, variant);
    expect.soft(await page.evaluate(audit), variant.label).toEqual([]);
  }
}

test('spacing holds at 320px', async ({ page }) => {
  await run(page);
});

test('spacing holds at 1280px', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await run(page);
});
