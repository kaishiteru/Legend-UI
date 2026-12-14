// Builds tokens/legend.tokens.json into CSS variables, a TypeScript object and a flat JSON file.
// Run: `npm run tokens`. `checks/generated.mjs` fails the build when the outputs are stale.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const HEADER = 'Generated from tokens/legend.tokens.json and tokens/themes/*.tokens.json by tokens/build.mjs. Do not edit.';

/** The theme every other theme starts from. Its values are tokens/legend.tokens.json. */
export const BASE_THEME = 'techie';
/** The only groups a theme may change. Space, size, duration and ease are the same in every theme. */
export const THEMEABLE = ['color', 'radius', 'border', 'font', 'type', 'shadow', 'chart'];

const readJson = (file) => JSON.parse(readFileSync(join(root, file), 'utf8'));

/** A token tree as a flat list of leaves: { path, name, type, value, light, description }. */
function leaves(tree) {
  const out = [];
  const walk = (node, path, type) => {
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith('$')) continue;
      const childType = child.$type ?? type;
      if ('$value' in child) {
        out.push({
          path: [...path, key],
          name: [...path, key].join('.'),
          type: childType,
          value: child.$value,
          light: child.$extensions?.legend?.light,
          description: child.$description,
        });
      } else {
        walk(child, [...path, key], childType);
      }
    }
  };
  walk(tree, [], undefined);
  return out;
}

/** The themes, base first: [{ name, description, overrides: Map<token name, { value, light }> }]. */
export function readThemes() {
  const dir = join(root, 'tokens/themes');
  const files = existsSync(dir) ? readdirSync(dir).filter((file) => file.endsWith('.tokens.json')).sort() : [];
  return [
    { name: BASE_THEME, description: readJson('tokens/legend.tokens.json').$description, overrides: new Map() },
    ...files.map((file) => {
      const tree = readJson(`tokens/themes/${file}`);
      return {
        name: file.replace('.tokens.json', ''),
        description: tree.$description,
        overrides: new Map(leaves(tree).map((leaf) => [leaf.name, leaf])),
      };
    }),
  ];
}

const geometry = (shadow) => `${shadow.offsetX} ${shadow.offsetY} ${shadow.blur} ${shadow.spread}`;

/** What is wrong with the theme files, as sentences. An empty list means every theme is sound. */
export function themeProblems() {
  const base = new Map(leaves(readJson('tokens/legend.tokens.json')).map((token) => [token.name, token]));
  const problems = [];
  for (const theme of readThemes().slice(1)) {
    const where = `tokens/themes/${theme.name}.tokens.json`;
    if (!/^[a-z][a-z0-9-]*$/.test(theme.name)) problems.push(`${where}: a theme's file name is lower case letters, digits and hyphens.`);
    for (const [name, override] of theme.overrides) {
      const token = base.get(name);
      if (!token) {
        problems.push(`${where}: "${name}" is not a token. A theme changes the values of tokens that exist; add a new token to tokens/legend.tokens.json first.`);
        continue;
      }
      if (!THEMEABLE.includes(token.path[0])) {
        problems.push(`${where}: "${name}" is the same in every theme. A theme may change only ${THEMEABLE.join(', ')}.`);
      }
      if (token.light !== undefined && override.light === undefined) {
        problems.push(`${where}: "${name}" has a dark and a light value, so the theme must give both. Add $extensions.legend.light.`);
      }
      if (token.type === 'shadow' && override.light !== undefined && geometry(override.value) !== geometry(override.light)) {
        problems.push(`${where}: "${name}" may change its colour between dark and light, but not its offsets, blur or spread.`);
      }
    }
  }
  return problems;
}

/**
 * Flat list of tokens: { path, name, type, value, light, description, themes }.
 * `value` and `light` are the base theme's. `themes[name]` is { value, light } in every theme, inherited from the
 * base where a theme does not change it.
 */
export function readTokens() {
  const themes = readThemes();
  return leaves(readJson('tokens/legend.tokens.json')).map((token) => ({
    ...token,
    themes: Object.fromEntries(
      themes.map((theme) => {
        const override = theme.overrides.get(token.name);
        return [theme.name, override ? { value: override.value, light: override.light } : { value: token.value, light: token.light }];
      }),
    ),
    changedIn: themes.filter((theme) => theme.overrides.has(token.name)).map((theme) => theme.name),
  }));
}

const varName = (path) => `--lgd-${path.join('-')}`;
const rem = (px) => `${parseFloat(px) / 16}rem`;

function toCss(type, value) {
  if (type === 'fontFamily') return [].concat(value).map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(', ');
  if (type === 'shadow') return `${geometry(value)} ${value.color}`;
  return String(value);
}

/** One value for both modes. `light-dark()` picks by the element's `color-scheme`, which `data-mode` sets. */
function moded(type, dark, light) {
  if (light === undefined) return toCss(type, dark);
  if (type === 'shadow') return `${geometry(dark)} light-dark(${light.color}, ${dark.color})`;
  return dark === light ? toCss(type, dark) : `light-dark(${toCss(type, light)}, ${toCss(type, dark)})`;
}

function reference(value) {
  const match = /^\{(.+)\}$/.exec(value);
  return match ? `var(${varName(match[1].split('.'))})` : value;
}

/** CSS declarations for one token in one theme. Typography expands to five variables: `font` can't carry tracking. */
function declarations(token, { value, light }) {
  if (token.type !== 'typography') return [[varName(token.path), moded(token.type, value, light)]];
  const role = token.path.at(-1);
  const size = rem(value.fontSize);
  const line = rem(value.lineHeight);
  return [
    [`--lgd-font-size-${role}`, size],
    [`--lgd-line-height-${role}`, line],
    [`--lgd-font-weight-${role}`, String(value.fontWeight)],
    [`--lgd-letter-spacing-${role}`, value.letterSpacing ?? '0em'],
    [varName(token.path), `${value.fontWeight} ${size}/${line} ${reference(value.fontFamily)}`],
  ];
}

const block = (selector, lines) => `${selector} {\n${lines.map((l) => `  ${l}`).join('\n')}\n}\n`;
const decl = ([name, value]) => `${name}: ${value};`;

export function buildTokens() {
  const problems = themeProblems();
  if (problems.length) throw new Error(`Themes: ${problems.length} problem(s)\n${problems.map((line) => `  ${line}`).join('\n')}`);

  const tokens = readTokens();
  const themes = readThemes();
  const fixed = tokens.filter((t) => !THEMEABLE.includes(t.path[0]));
  const themed = tokens.filter((t) => THEMEABLE.includes(t.path[0]));

  const css = [
    `/* ${HEADER} */\n`,
    '/* The same in every theme. */',
    block(':root', fixed.flatMap((t) => declarations(t, t)).map(decl)),
    // A theme block holds every themeable token, so a theme set on any element is whole wherever it sits.
    ...themes.flatMap((theme) => [
      `/* Theme: ${theme.name}${theme.name === BASE_THEME ? ' (the default)' : ''}. */`,
      block(
        theme.name === BASE_THEME ? `:root,\n[data-theme='${theme.name}']` : `[data-theme='${theme.name}']`,
        themed.flatMap((t) => declarations(t, t.themes[theme.name])).map(decl),
      ),
    ]),
    '/* Mode: dark is the default. Every colour is a light-dark() pair, so the mode is only a color-scheme. */',
    block(":root,\n[data-mode='dark']", ['color-scheme: dark;']),
    block("[data-mode='light']", ['color-scheme: light;']),
    block("[data-mode='auto']", ['color-scheme: light dark;']),
  ].join('\n');

  const inMode = (pair) => (pair.light === undefined ? { value: pair.value } : { dark: pair.value, light: pair.light });
  const flat = {};
  for (const t of tokens) {
    flat[t.name] = {
      type: t.type,
      var: varName(t.path),
      ...inMode(t),
      ...(t.changedIn.length ? { themes: Object.fromEntries(t.changedIn.map((name) => [name, inMode(t.themes[name])])) } : {}),
      ...(t.description ? { description: t.description } : {}),
    };
  }
  const json = `${JSON.stringify(flat, null, 2)}\n`;

  const ts = [
    `// ${HEADER}`,
    `export const tokens = ${JSON.stringify(flat, null, 2)} as const;`,
    '',
    'export type TokenName = keyof typeof tokens;',
    '',
    '/** The themes, default first. Set one with `data-theme` on any element; set dark or light with `data-mode`. */',
    `export const themes = ${JSON.stringify(themes.map((theme) => theme.name))} as const;`,
    'export type ThemeName = (typeof themes)[number];',
    '',
    '/** `cssVar("color.action")` returns `var(--lgd-color-action)`. */',
    'export const cssVar = (name: TokenName): string => `var(${tokens[name].var})`;',
    '',
  ].join('\n');

  // The published package ships plain JavaScript with its types beside it, so any app can import it.
  const themeNames = JSON.stringify(themes.map((theme) => theme.name));
  const js = [
    `// ${HEADER}`,
    `export const tokens = ${JSON.stringify(flat, null, 2)};`,
    '',
    `export const themes = ${themeNames};`,
    '',
    'export const cssVar = (name) => `var(${tokens[name].var})`;',
    '',
  ].join('\n');
  const dts = [
    `// ${HEADER}`,
    `export declare const tokens: ${JSON.stringify(flat, null, 2)};`,
    '',
    'export type TokenName = keyof typeof tokens;',
    '',
    '/** The themes, default first. Set one with `data-theme` on any element; set dark or light with `data-mode`. */',
    `export declare const themes: readonly ${themeNames};`,
    'export type ThemeName = (typeof themes)[number];',
    '',
    '/** `cssVar("color.action")` returns `var(--lgd-color-action)`. */',
    'export declare const cssVar: (name: TokenName) => string;',
    '',
  ].join('\n');

  return {
    'packages/core/tokens.css': css,
    'packages/core/tokens.flat.json': json,
    'packages/core/tokens.ts': ts,
    'packages/core/tokens.js': js,
    'packages/core/tokens.d.ts': dts,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [file, content] of Object.entries(buildTokens())) {
    writeFileSync(join(root, file), content);
    console.log(`wrote ${file}`);
  }
}
