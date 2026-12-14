// Shared by the ESLint plugin (index.js) and the Stylelint plugin (stylelint.js).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

export const SPACE_SCALE = [4, 8, 12, 16, 24, 32];
export const TYPE_ROLES = ['display', 'display-wide', 'title', 'heading', 'name', 'body', 'caption', 'micro'];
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

/** Every `--lgd-` variable the tokens define, read from @legend-ui/core. Null if the tokens can't be found. */
function readTokens() {
  const require = createRequire(import.meta.url);
  const places = [() => require.resolve('@legend-ui/core/tokens.css'), () => new URL('../core/tokens.css', import.meta.url)];
  for (const place of places) {
    try {
      const names = readFileSync(place(), 'utf8').match(/--lgd-[\w-]+(?=\s*:)/g);
      if (names) return new Set(names);
    } catch {
      // Try the next place.
    }
  }
  return null;
}

export const TOKENS = readTokens();

/** The tokens that share the longest start with a name that does not exist, as suggestions. */
export function nearestTokens(name) {
  if (!TOKENS) return [];
  const shared = (other) => {
    let length = 0;
    while (length < name.length && name[length] === other[length]) length += 1;
    return length;
  };
  const ranked = [...TOKENS].map((token) => [shared(token), token]).sort((a, b) => b[0] - a[0] || a[1].localeCompare(b[1]));
  return ranked.slice(0, 3).map(([, token]) => token);
}

/**
 * Returns the first `--lgd-` variable in a value that is not a token, or null. The `--lgd-` prefix belongs to
 * tokens; a component's own variables start with `--_`.
 */
export function findUnknownToken(value) {
  if (!TOKENS) return null;
  for (const [name] of String(value).matchAll(/--lgd-[\w-]+/g)) {
    // A name that ends in a hyphen is a prefix being joined to something, as in the token build, not a variable.
    if (!name.endsWith('-') && !TOKENS.has(name)) return name;
  }
  return null;
}

/** Returns the raw time found in a transition or animation value ("200ms", "0.3s"), or null. Zero and tokens are fine. */
export function findRawTime(value) {
  const text = String(value).replace(/var\([^)]*\)/gi, '');
  for (const match of text.matchAll(/(?<![\w.-])(\d*\.?\d+)m?s\b/gi)) {
    if (parseFloat(match[1]) !== 0) return match[0];
  }
  return null;
}

export const MESSAGES = {
  themeSelector: (found) =>
    `The selector "${found}" looks at the theme or the mode. A component reads tokens and nothing else, so it works in every theme. If a theme needs a different value here, add a token and give it a value per theme in tokens/themes/. See themes.md.`,
  time: (found) =>
    `Raw time "${found}". Use a duration token: var(--lgd-duration-fast) for a change of state, var(--lgd-duration-loop) for a spinner or caret. Nothing else moves; see motion.md.`,
  token: (found) =>
    `"${found}" is not a token, so it has no value. Use one that exists, such as ${nearestTokens(found).join(', ')}. The tokens are listed in packages/core/tokens.flat.json; a component's own variable starts with --_.`,
  color: (found) =>
    `Raw colour "${found}". Use a token instead: var(--lgd-color-…). The tokens are listed in packages/core/tokens.flat.json; only tokens/legend.tokens.json may hold raw colours.`,
  space: (found) =>
    `"${found}" is not a spacing token. Use var(--lgd-space-${nearestSpace(found)}). The scale is ${SPACE_SCALE.join(', ')}; gaps belong to the parent, so prefer gap over margin.`,
  fontSize: (found) =>
    `"${found}" is not a type role. Use a type role: font: var(--lgd-type-body), or font-size: var(--lgd-font-size-body). Roles: ${TYPE_ROLES.join(', ')}.`,
};
