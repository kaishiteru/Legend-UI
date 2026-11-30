// Builds tokens/legend.tokens.json into CSS variables, a TypeScript object and a flat JSON file.
// Run: `npm run tokens`. `checks/generated.mjs` fails the build when the outputs are stale.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const HEADER = 'Generated from tokens/legend.tokens.json by tokens/build.mjs. Do not edit.';

/** Flat list of tokens: { path, name, type, value, light, description }. */
export function readTokens() {
  const tree = JSON.parse(readFileSync(join(root, 'tokens/legend.tokens.json'), 'utf8'));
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

const varName = (path) => `--lgd-${path.join('-')}`;
const rem = (px) => `${parseFloat(px) / 16}rem`;

function toCss(type, value) {
  if (type === 'fontFamily') return [].concat(value).map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(', ');
  if (type === 'shadow') return `${value.offsetX} ${value.offsetY} ${value.blur} ${value.spread} ${value.color}`;
  return String(value);
}

function reference(value) {
  const match = /^\{(.+)\}$/.exec(value);
  return match ? `var(${varName(match[1].split('.'))})` : value;
}

/** CSS declarations for one token in one theme. Typography expands to four variables. */
function declarations(token, value) {
  if (token.type !== 'typography') return [[varName(token.path), toCss(token.type, value)]];
  const role = token.path.at(-1);
  const size = rem(value.fontSize);
  const line = rem(value.lineHeight);
  return [
    [`--lgd-font-size-${role}`, size],
    [`--lgd-line-height-${role}`, line],
    [`--lgd-font-weight-${role}`, String(value.fontWeight)],
    [varName(token.path), `${value.fontWeight} ${size}/${line} ${reference(value.fontFamily)}`],
  ];
}

const block = (selector, lines) => `${selector} {\n${lines.map((l) => `  ${l}`).join('\n')}\n}\n`;
const decl = ([name, value]) => `${name}: ${value};`;

export function buildTokens() {
  const tokens = readTokens();
  const fixed = tokens.filter((t) => t.light === undefined);
  const themed = tokens.filter((t) => t.light !== undefined);

  const css = [
    `/* ${HEADER} */\n`,
    block(':root', fixed.flatMap((t) => declarations(t, t.value)).map(decl)),
    block(":root,\n[data-theme='dark']", ['color-scheme: dark;', ...themed.flatMap((t) => declarations(t, t.value)).map(decl)]),
    block("[data-theme='light']", ['color-scheme: light;', ...themed.flatMap((t) => declarations(t, t.light)).map(decl)]),
  ].join('\n');

  const flat = {};
  for (const t of tokens) {
    flat[t.name] = {
      type: t.type,
      var: varName(t.path),
      ...(t.light === undefined ? { value: t.value } : { dark: t.value, light: t.light }),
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
    '/** `cssVar("color.action")` returns `var(--lgd-color-action)`. */',
    'export const cssVar = (name: TokenName): string => `var(${tokens[name].var})`;',
    '',
  ].join('\n');

  return {
    'packages/core/tokens.css': css,
    'packages/core/tokens.flat.json': json,
    'packages/core/tokens.ts': ts,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [file, content] of Object.entries(buildTokens())) {
    writeFileSync(join(root, file), content);
    console.log(`wrote ${file}`);
  }
}
