// Contrast check: every text and non-text token pair, in both themes (WCAG 2.2 AA).
// Text needs 4.5:1. Non-text (boundaries, icons, focus rings, chart marks) needs 3:1.
import { readTokens } from '../tokens/build.mjs';

const TEXT = 4.5;
const NON_TEXT = 3;
const BACKGROUNDS = ['page', 'surface', 'stage'];

/** [foreground, background, minimum, what it is used for] */
const PAIRS = [
  ...['fg-strong', 'fg', 'fg-faint', 'action-text', 'critical', 'caution', 'success'].flatMap((fg) =>
    BACKGROUNDS.map((bg) => [fg, bg, TEXT, 'text']),
  ),
  ['on-action', 'action', TEXT, 'primary button label'],
  ['on-action', 'action-hover', TEXT, 'primary button label under the pointer'],
  ['fg-strong', 'hover', TEXT, 'secondary button label under the pointer'],
  ['critical', 'hover', TEXT, 'destructive button label under the pointer'],
  ...['border-strong', 'action', 'action-text', 'critical', 'caution', 'success', 'chart-fill', 'chart-outline'].flatMap((fg) =>
    BACKGROUNDS.map((bg) => [fg, bg, NON_TEXT, 'boundary, icon or mark']),
  ),
];

// `border` is decorative (card and row hairlines) and is exempt under WCAG 1.4.11. It must never be
// the only cue for a control's boundary; controls use `border-strong`.

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const colors = Object.fromEntries(
  readTokens()
    .filter((token) => token.path[0] === 'color')
    .map((token) => [token.path[1], { dark: token.value, light: token.light }]),
);

const failures = [];
let checked = 0;
for (const theme of ['dark', 'light']) {
  for (const [fg, bg, minimum, use] of PAIRS) {
    const value = ratio(colors[fg][theme], colors[bg][theme]);
    checked += 1;
    if (value < minimum) {
      failures.push(
        `${theme}: ${fg} (${colors[fg][theme]}) on ${bg} (${colors[bg][theme]}) is ${value.toFixed(2)}:1; ${use} needs ${minimum}:1. Change the token in tokens/legend.tokens.json.`,
      );
    }
  }
}

if (failures.length) {
  console.error(`Contrast: ${failures.length} of ${checked} pairs fail\n${failures.map((line) => `  ${line}`).join('\n')}`);
  process.exit(1);
}
console.log(`Contrast: ${checked} token pairs pass in dark and light`);
