// Contrast check: every text and non-text token pair, in every theme and in both modes (WCAG 2.2 AA).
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
  ['fg-strong', 'hover', TEXT, 'menu item or row under the pointer'],
  ['fg-strong', 'neutral-fill', TEXT, 'secondary button label'],
  ['fg-strong', 'neutral-fill-hover', TEXT, 'secondary button label under the pointer'],
  ['on-critical', 'critical-fill', TEXT, 'destructive button label'],
  ['on-critical', 'critical-fill-hover', TEXT, 'destructive button label under the pointer'],
  ['action-text', 'hover', TEXT, 'quiet button label under the pointer'],
  ...['fg-strong', 'caution', 'critical'].map((fg) => [fg, 'mark-fill', NON_TEXT, 'icon in an icon mark']),
  ...['fg-strong', 'fg'].map((fg) => [fg, 'backdrop-glow', TEXT, 'text over the glow of a backdrop']),
  ...['fg', 'fg-faint', 'action-text'].map((fg) => [fg, 'quiet-fill', TEXT, 'sources and other supporting text']),
  ...['fg-strong', 'fg', 'fg-faint'].map((fg) => [fg, 'border', TEXT, 'text over the lit pixels of a backdrop']),
  ...['border-strong', 'action', 'action-text', 'critical', 'caution', 'success', 'chart-fill', 'chart-outline', 'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5'].flatMap((fg) =>
    BACKGROUNDS.map((bg) => [fg, bg, NON_TEXT, 'boundary, icon or mark']),
  ),
];

// `border` is decorative (card and row hairlines) and is exempt under WCAG 1.4.11. It must never be
// the only cue for a control's boundary; controls use `border-strong`.

// A colour with an alpha channel (#rrggbbaa) is seen over the surface it sits on, so it is blended there first.
function over(hex, under) {
  if (hex.length !== 9) return hex;
  const alpha = parseInt(hex.slice(7, 9), 16) / 255;
  const mix = [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * alpha + parseInt(under.slice(i, i + 2), 16) * (1 - alpha)));
  return `#${mix.map((n) => n.toString(16).padStart(2, '0')).join('')}`;
}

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

const tokens = readTokens().filter((token) => token.path[0] === 'color');
const themes = Object.keys(tokens[0].themes);

const failures = [];
let checked = 0;
for (const theme of themes) {
  const colors = Object.fromEntries(tokens.map((token) => [token.path[1], { dark: token.themes[theme].value, light: token.themes[theme].light }]));
  const file = theme === themes[0] ? 'tokens/legend.tokens.json' : `tokens/themes/${theme}.tokens.json`;
  for (const mode of ['dark', 'light']) {
    for (const [fg, bg, minimum, use] of PAIRS) {
      const surface = colors.surface[mode];
      const value = ratio(over(colors[fg][mode], surface), over(colors[bg][mode], surface));
      checked += 1;
      if (value < minimum) {
        failures.push(
          `${theme}, ${mode}: ${fg} (${colors[fg][mode]}) on ${bg} (${colors[bg][mode]}) is ${value.toFixed(2)}:1; ${use} needs ${minimum}:1. Change the token in ${file}.`,
        );
      }
    }
  }
}

if (failures.length) {
  console.error(`Contrast: ${failures.length} of ${checked} pairs fail\n${failures.map((line) => `  ${line}`).join('\n')}`);
  process.exit(1);
}
console.log(`Contrast: ${checked} token pairs pass in ${themes.length} themes (${themes.join(', ')}), dark and light`);
