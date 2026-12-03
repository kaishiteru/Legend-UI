// Lists every <NewPart> in the source: the parts people or agents built because no component did the job.
// This is the list a design system owner works through. A part that turns up more than once is the first
// candidate to become a component.
//
//   node scripts/new-parts.mjs            scans this repo's docs and patterns
//   node scripts/new-parts.mjs src app    scans the folders you name
//   node scripts/new-parts.mjs --json     prints JSON, for sending to a tracker
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const SKIP = new Set(['node_modules', 'dist', '.git', 'test-results']);

function filesIn(folder, out = []) {
  for (const name of readdirSync(folder)) {
    if (SKIP.has(name)) continue;
    const path = join(folder, name);
    if (statSync(path).isDirectory()) filesIn(path, out);
    else if (/\.(tsx|jsx)$/.test(name)) out.push(path);
  }
  return out;
}

/** The text of a JSX attribute when it is written out as a string; otherwise a note that it is computed. */
function textOf(attribute) {
  const value = attribute.initializer;
  if (!value) return '';
  if (ts.isStringLiteral(value)) return value.text;
  if (ts.isJsxExpression(value) && value.expression && (ts.isStringLiteral(value.expression) || ts.isNoSubstitutionTemplateLiteral(value.expression))) {
    return value.expression.text;
  }
  return '(computed)';
}

export function findNewParts(folders, root = process.cwd()) {
  const found = [];
  for (const folder of folders) {
    if (!existsSync(folder)) continue;
    for (const file of filesIn(folder)) {
      const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
      const visit = (node) => {
        if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && node.tagName.getText() === 'NewPart') {
          const part = { name: '', job: '', why: '', base: '' };
          for (const attribute of node.attributes.properties) {
            if (ts.isJsxAttribute(attribute) && attribute.name.getText() in part) part[attribute.name.getText()] = textOf(attribute);
          }
          const { line } = source.getLineAndCharacterOfPosition(node.getStart());
          found.push({ ...part, where: `${relative(root, file).replace(/\\/g, '/')}:${line + 1}` });
        }
        ts.forEachChild(node, visit);
      };
      visit(source);
    }
  }
  return found;
}

/** One entry per part name, with every place it is used. */
export function group(parts) {
  const byName = new Map();
  for (const part of parts) {
    const entry = byName.get(part.name) ?? { name: part.name, job: part.job, why: part.why, base: part.base, where: [] };
    entry.where.push(part.where);
    byName.set(part.name, entry);
  }
  return [...byName.values()].sort((a, b) => b.where.length - a.where.length || a.name.localeCompare(b.name));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const folders = args.filter((arg) => !arg.startsWith('--'));
  const parts = group(findNewParts(folders.length ? folders : ['docs/src', 'patterns']));
  if (args.includes('--json')) {
    console.log(JSON.stringify(parts, null, 2));
  } else if (parts.length === 0) {
    console.log('No new parts. Everything is built from components.');
  } else {
    console.log(`${parts.length} new ${parts.length === 1 ? 'part' : 'parts'}, most used first:\n`);
    for (const part of parts) {
      console.log(`${part.name}${part.base ? ` (from ${part.base})` : ''}, used ${part.where.length} ${part.where.length === 1 ? 'time' : 'times'}`);
      console.log(`  Job: ${part.job}`);
      console.log(`  Why: ${part.why}`);
      for (const where of part.where) console.log(`  At:  ${where}`);
      console.log('');
    }
  }
}
