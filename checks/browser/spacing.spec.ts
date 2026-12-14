// Spacing check: nothing off the 4px scale, no doubled gaps, left edges line up, the lead column holds,
// controls are at least 44px, button and dropdown text sits in the middle, the root font size is untouched,
// one primary button per view, and nothing overflows at 320px.
import { expect, test, type Page } from '@playwright/test';
import { THEMES, type Theme, variants, visit } from './harness';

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
    // Skip what nobody sees: drawings, and anything inside a visually hidden element, such as a chart's data table.
    (el) => visible(el) && !el.closest('svg') && !el.closest('.lgd-visually-hidden') && (modal || !el.closest('dialog')),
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

  // One left edge: the direct children of a page column or a section start at the same x. A child fixed to the
  // screen, such as the Toast region, sits outside the column, so it has no edge to line up.
  const inColumn = (el: Element) => visible(el) && getComputedStyle(el).position !== 'fixed';
  for (const parent of scope.querySelectorAll('.lgd-page, .lgd-section')) {
    const edges = [...parent.children].filter(inColumn).map((child) => Math.round(child.getBoundingClientRect().left));
    if (new Set(edges).size > 1) problems.push(`${describe(parent)} has children on different left edges: ${[...new Set(edges)].join(', ')}px`);
  }

  // The lead column: text starts 120px from the inside edge of its card.
  for (const text of scope.querySelectorAll('.lgd-lead-row__text')) {
    const card = text.closest('.lgd-card');
    if (!card || !visible(text)) continue;
    const offset = Math.round(text.getBoundingClientRect().left - card.getBoundingClientRect().left - card.clientLeft);
    if (offset !== 120) problems.push(`${describe(text)} starts ${offset}px from its card edge; the lead column puts it at 120px`);
  }

  // Touch targets: 44px. Compact controls are smaller to look at, so measure the stretched target
  // their ::before draws; a side-nav link may drop to 32px, but only with a mouse.
  const CONTROLS =
    '.lgd-button, .lgd-segment, .lgd-tab, .lgd-checkbox, .lgd-radio, .lgd-toggle, .lgd-field__input, .lgd-select__input, .lgd-search-bar, ' +
    '.lgd-search-bar__clear, .lgd-accordion-item__trigger, .lgd-breadcrumbs__link, .lgd-side-nav__link, .lgd-tag__remove, button.lgd-status-tile, .lgd-row__link, ' +
    '.lgd-top-nav__link, .lgd-top-nav__brand, .lgd-tree__item, .lgd-notification__dismiss, .lgd-table__sort, ' +
    '.lgd-slider__input, .lgd-tag-input__box, .lgd-otp__input, .lgd-date-picker__trigger, .lgd-calendar__day, .lgd-chat-input__input, .lgd-menu__item, .lgd-chat-input__option, .lgd-command-bar__item';
  const finePointer = matchMedia('(min-width: 48rem) and (pointer: fine)').matches;
  for (const control of scope.querySelectorAll(CONTROLS)) {
    if (!visible(control)) continue;
    // A row's link stretches over the whole row, so measure the row.
    const target = control.classList.contains('lgd-row__link') ? control.closest('.lgd-row')! : control;
    let { width, height } = target.getBoundingClientRect();
    // The chat box's textarea grows from one line, and a contained slider's input lies inside its box's border:
    // in both, the box around the control is the target.
    const box = control.closest('.lgd-chat-input__box, .lgd-slider__box');
    if (box) ({ width, height } = box.getBoundingClientRect());
    if (control.matches('.lgd-button--sm, .lgd-tag__remove')) {
      const stretch = getComputedStyle(control, '::before');
      width -= parseFloat(stretch.left) + parseFloat(stretch.right);
      height -= parseFloat(stretch.top) + parseFloat(stretch.bottom);
    }
    const minimum = finePointer && control.matches('.lgd-side-nav__link') ? 32 : 44;
    if (height < minimum || width < minimum) {
      problems.push(`${describe(control)} has a ${Math.round(width)}x${Math.round(height)}px target; targets are at least ${minimum}px`);
    }
  }

  // The root font size is the person's own (16px unless they changed it). Every size token is a rem, so a theme
  // that sets a font on the root element shrinks or grows the whole kit.
  const rootSize = getComputedStyle(document.documentElement).fontSize;
  if (rootSize !== '16px') problems.push(`the root font size is ${rootSize}; a theme or mode must not set a font on the root element`);

  // One line of text sits in the middle of its button or dropdown.
  for (const control of scope.querySelectorAll('.lgd-button, .lgd-select__input')) {
    if (!visible(control)) continue;
    const box = control.getBoundingClientRect();
    if (control instanceof HTMLSelectElement) {
      const style = getComputedStyle(control);
      const lean = parseFloat(style.paddingTop) + parseFloat(style.borderTopWidth) - parseFloat(style.paddingBottom) - parseFloat(style.borderBottomWidth);
      if (Math.abs(lean) > 1) problems.push(`${describe(control)} has ${lean}px more room above its text than below`);
      continue;
    }
    // Every piece of text in the control. A label that wraps has no single middle, so it is left alone.
    const walker = document.createTreeWalker(control, NodeFilter.SHOW_TEXT);
    const lines: DOMRect[] = [];
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      if (!text.textContent?.trim() || text.parentElement?.closest('.lgd-visually-hidden')) continue;
      const range = document.createRange();
      range.selectNodeContents(text);
      lines.push(...range.getClientRects());
    }
    if (lines.length === 0 || lines.some((line) => Math.abs(line.top - lines[0].top) > 1)) continue;
    const off = (lines[0].top + lines[0].bottom) / 2 - (box.top + box.bottom) / 2;
    if (Math.abs(off) > 1) problems.push(`${describe(control)} has its text ${Math.abs(off).toFixed(1)}px ${off < 0 ? 'above' : 'below'} the middle`);
  }

  // One primary button per view.
  const primaries = [...scope.querySelectorAll('.lgd-button--primary')].filter(visible).length;
  if (primaries > 1) problems.push(`${primaries} primary buttons are visible at once; a view has one`);

  // Nothing pushes the page sideways.
  const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (overflow > 0) problems.push(`the page scrolls sideways by ${overflow}px at ${window.innerWidth}px wide`);

  return problems;
}

async function run(page: Page, theme: Theme) {
  for (const variant of await variants(page, theme)) {
    if (variant.mode === 'light') continue; // Layout is the same in both modes.
    await visit(page, variant);
    expect.soft(await page.evaluate(audit), variant.label).toEqual([]);
  }
}

// A theme changes type sizes and corners, so the layout is measured in each one.
for (const theme of THEMES) {
  test(`spacing holds at 320px (${theme})`, async ({ page }) => {
    await run(page, theme);
  });

  test(`spacing holds at 1280px (${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await run(page, theme);
  });
}
