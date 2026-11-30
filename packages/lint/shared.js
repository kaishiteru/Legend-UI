// Shared by the ESLint plugin (index.js) and the Stylelint plugin (stylelint.js).

export const SPACE_SCALE = [4, 8, 12, 16, 24, 32];
export const TYPE_ROLES = ['display', 'display-wide', 'title', 'heading', 'name', 'body', 'caption'];
export const BADGE_TONES = ['critical', 'caution', 'success', 'neutral'];

export const SPACE_VAR = new RegExp(`^var\\(--lgd-space-(${SPACE_SCALE.join('|')})\\)$`);
export const FONT_SIZE_VAR = new RegExp(`^var\\(--lgd-font-size-(${TYPE_ROLES.join('|')})\\)$`);
export const TYPE_VAR = new RegExp(`^var\\(--lgd-type-(${TYPE_ROLES.join('|')})\\)$`);

export const HEX = /(^|[^\w&-])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/i;
export const COLOR_FUNCTION = /\b(?:rgb|hsl|hwb|lab|lch|oklab|oklch)a?\(/i;
export const WHOLE_COLOR = /^\s*(?:#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})|(?:rgb|hsl|hwb|lab|lch|oklab|oklch)a?\(.*\))\s*$/i;

// The named colours people actually reach for. `transparent`, `currentColor` and `inherit` are fine.
export const NAMED_COLORS = new Set(
  `black white red green blue yellow orange purple pink gray grey silver maroon olive lime aqua teal navy fuchsia
   cyan magenta brown gold indigo violet coral salmon crimson tomato orchid plum khaki beige ivory lavender tan
   turquoise skyblue steelblue royalblue slateblue slategray slategrey dimgray dimgrey lightgray lightgrey darkgray
   darkgrey gainsboro whitesmoke snow darkred darkgreen darkblue darkorange lightblue lightgreen hotpink deeppink
   rebeccapurple dodgerblue firebrick forestgreen seagreen limegreen goldenrod chocolate sienna peru midnightblue`
    .split(/\s+/)
    .filter(Boolean),
);

/** Returns the raw colour found in a CSS value, or null. Token references are skipped. */
export function findRawColor(value, { named = false } = {}) {
  const text = String(value)
    .replace(/url\([^)]*\)/gi, '')
    .replace(/var\(\s*--[\w-]+/gi, 'var(');
  const hex = HEX.exec(text);
  if (hex) return hex[0].slice(hex[1].length);
  const fn = COLOR_FUNCTION.exec(text);
  if (fn) return `${fn[0]}…)`;
  if (named) {
    for (const word of text.toLowerCase().split(/[^a-z]+/)) {
      if (NAMED_COLORS.has(word)) return word;
    }
  }
  return null;
}

/** Splits a CSS value on spaces that are not inside brackets. */
export function splitValue(value) {
  const parts = [];
  let depth = 0;
  let current = '';
  for (const char of String(value).trim()) {
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (/\s/.test(char) && depth === 0) {
      if (current) parts.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  if (current) parts.push(current);
  return parts;
}

/** Suggests the nearest step on the scale for a raw px value. */
export function nearestSpace(part) {
  const px = parseFloat(part);
  if (Number.isNaN(px)) return SPACE_SCALE[0];
  return SPACE_SCALE.reduce((best, step) => (Math.abs(step - Math.abs(px)) < Math.abs(best - Math.abs(px)) ? step : best));
}

export const isSpaceValue = (part) => part === '0' || part === 'auto' || part === 'inherit' || SPACE_VAR.test(part);

export const MESSAGES = {
  color: (found) =>
    `Raw colour "${found}". Use a token instead: var(--lgd-color-…). The tokens are listed in packages/core/tokens.flat.json; only tokens/legend.tokens.json may hold raw colours.`,
  space: (found) =>
    `"${found}" is not a spacing token. Use var(--lgd-space-${nearestSpace(found)}). The scale is ${SPACE_SCALE.join(', ')}; gaps belong to the parent, so prefer gap over margin.`,
  fontSize: (found) =>
    `"${found}" is not a type role. Use a type role: font: var(--lgd-type-body), or font-size: var(--lgd-font-size-body). Roles: ${TYPE_ROLES.join(', ')}.`,
};
