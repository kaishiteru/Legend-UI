#!/usr/bin/env node
// legendui: copy component source into your app, so you (and your agent) can read and change it.
//   npx @legendui/cli list
//   npx @legendui/cli add button confirm-sheet [--dir src/components/legend] [--overwrite]
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const packed = join(here, '../registry');
const repo = { components: join(here, '../../react/src'), core: join(here, '../../core') };
// The licence travels with every copy, so `add` puts it beside the components.
const LICENSE = join(here, '../LICENSE');
// Published: the sources are packed beside the CLI. In the repo: read them from the workspace.
const sources = existsSync(packed) ? { components: join(packed, 'components'), core: join(packed, 'core') } : repo;

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const CORE_FILES = ['tokens.css', 'base.css', 'legend.css'];

/** name -> file, for every component file and every component it exports. */
export function registry() {
  const entries = new Map();
  for (const file of readdirSync(sources.components).filter((f) => f.endsWith('.tsx')).sort()) {
    const text = readFileSync(join(sources.components, file), 'utf8');
    entries.set(kebab(file.replace(/\.tsx$/, '')), file);
    for (const match of text.matchAll(/^export interface (\w+)Props\b/gm)) {
      if (!entries.has(kebab(match[1]))) entries.set(kebab(match[1]), file);
    }
  }
  return entries;
}

/** A file plus everything it imports from its own folder, and the CSS that goes with each. */
function withDependencies(file, seen = new Set()) {
  if (seen.has(file)) return seen;
  seen.add(file);
  const css = file.replace(/\.tsx?$/, '.css');
  if (css !== file && existsSync(join(sources.components, css))) seen.add(css);
  const text = readFileSync(join(sources.components, file), 'utf8');
  for (const match of text.matchAll(/from '\.\/([\w-]+)'/g)) {
    const next = ['.tsx', '.ts'].map((ext) => match[1] + ext).find((name) => existsSync(join(sources.components, name)));
    if (next) withDependencies(next, seen);
  }
  return seen;
}

export function add(names, { dir = 'src/components/legend', overwrite = false, cwd = process.cwd() } = {}) {
  const entries = registry();
  const unknown = names.filter((name) => !entries.has(kebab(name)));
  if (unknown.length) {
    throw new Error(`Unknown component: ${unknown.join(', ')}. Run "legendui list" to see what you can add.`);
  }
  const target = resolve(cwd, dir);
  mkdirSync(target, { recursive: true });
  const files = new Set();
  for (const name of names) withDependencies(entries.get(kebab(name)), files);

  const result = { dir: target, copied: [], skipped: [] };
  const copy = (from, name) => {
    const to = join(target, name);
    if (existsSync(to) && !overwrite) return result.skipped.push(name);
    copyFileSync(from, to);
    result.copied.push(name);
  };
  copy(LICENSE, 'LICENSE');
  for (const name of CORE_FILES) copy(join(sources.core, name), name);
  for (const name of [...files].sort()) copy(join(sources.components, name), name);
  return result;
}

function packRegistry() {
  rmSync(packed, { recursive: true, force: true });
  mkdirSync(join(packed, 'core'), { recursive: true });
  cpSync(repo.components, join(packed, 'components'), { recursive: true });
  for (const name of CORE_FILES) copyFileSync(join(repo.core, name), join(packed, 'core', name));
}

const HELP = `legendui: copy Legend UI components into your app

  legendui list                        Show every component you can add
  legendui add <name...>               Copy components, their styles and what they depend on
      --dir <path>                     Where to put them (default: src/components/legend)
      --overwrite                      Replace files that already exist

Components need react and @phosphor-icons/react. Import legend.css once, then each component's CSS.`;

function main(argv) {
  const [command, ...rest] = argv;
  if (command === 'list') {
    const byFile = new Map();
    for (const [name, file] of registry()) byFile.set(file, [...(byFile.get(file) ?? []), name]);
    for (const [file, names] of byFile) console.log(`${names[0].padEnd(16)} ${file}${names.length > 1 ? `  (also: ${names.slice(1).join(', ')})` : ''}`);
    return;
  }
  if (command === 'pack-registry') return packRegistry();
  if (command !== 'add' || rest.length === 0) return console.log(HELP);

  const names = [];
  const options = {};
  for (let i = 0; i < rest.length; i += 1) {
    if (rest[i] === '--dir') options.dir = rest[(i += 1)];
    else if (rest[i] === '--overwrite') options.overwrite = true;
    else names.push(rest[i]);
  }
  const result = add(names, options);
  const where = relative(process.cwd(), result.dir) || '.';
  for (const name of result.copied) console.log(`added    ${join(where, name)}`);
  for (const name of result.skipped) console.log(`kept     ${join(where, name)} (already there; pass --overwrite to replace it)`);
  console.log(`\nNext: import "${where.replaceAll('\\', '/')}/legend.css" once in your app, then the CSS file of each component you use.`);
}

// npx may start this file through a link, so compare real paths, not the paths as given.
const runDirectly = () => {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};

if (process.argv[1] && runDirectly()) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
