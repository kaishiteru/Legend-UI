// Generates manifests/<name>.json and llms.txt from the component source.
// A manifest is read from the JSDoc on each `XProps` interface in packages/react/src, so it can't
// drift from the code: `checks/generated.mjs` fails when the committed files are stale.
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import { root } from '../tokens/build.mjs';

const SRC = 'packages/react/src';
export const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const clean = (text) => text.replace(/\s+/g, ' ').trim();
export const CATEGORIES = ['Actions', 'Inputs', 'Navigation', 'Overlays', 'Display', 'Charts', 'Layout', 'AI'];
function category(value, file, name) {
  if (!CATEGORIES.includes(value)) throw new Error(`${file}: ${name} has @category "${value}". Use one of: ${CATEGORIES.join(', ')}`);
  return value;
}
const commentOf = (comment) => (ts.getTextOfJSDocComment(comment) ?? '').trim();

function variantsOf(typeNode, aliases) {
  let node = typeNode;
  if (ts.isTypeReferenceNode(node) && aliases.has(node.typeName.getText())) node = aliases.get(node.typeName.getText());
  if (!ts.isUnionTypeNode(node)) return null;
  const values = node.types.map((t) => (ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal) ? t.literal.text : null));
  return values.every((v) => v !== null) ? values : null;
}

function readFile(file) {
  const source = ts.createSourceFile(file, readFileSync(join(root, SRC, file), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const aliases = new Map();
  source.forEachChild((node) => {
    if (ts.isTypeAliasDeclaration(node)) aliases.set(node.name.text, node.type);
  });

  const manifests = [];
  source.forEachChild((node) => {
    if (!ts.isInterfaceDeclaration(node) || !node.name.text.endsWith('Props')) return;
    const tags = ts.getJSDocTags(node);
    const all = (name) => tags.filter((tag) => tag.tagName.text === name).map((tag) => commentOf(tag.comment));
    const one = (name) => {
      const found = all(name);
      if (found.length !== 1 || !found[0]) throw new Error(`${file}: ${node.name.text} needs exactly one @${name}`);
      return found[0];
    };
    const some = (name) => {
      const found = all(name).map(clean);
      if (found.length === 0) throw new Error(`${file}: ${node.name.text} needs at least one @${name}`);
      return found;
    };

    const name = node.name.text.slice(0, -'Props'.length);
    const variants = {};
    const props = node.members.filter(ts.isPropertySignature).map((member) => {
      const propName = member.name.getText(source).replace(/^['"]|['"]$/g, '');
      const docs = ts.getJSDocCommentsAndTags(member).filter(ts.isJSDoc);
      const fallback = ts.getJSDocTags(member).find((tag) => tag.tagName.text === 'default');
      const values = member.type ? variantsOf(member.type, aliases) : null;
      if (values) variants[propName] = values;
      const prop = {
        name: propName,
        type: member.type ? clean(member.type.getText(source)) : 'unknown',
        required: !member.questionToken,
      };
      if (fallback) prop.default = commentOf(fallback.comment).replace(/^"(.*)"$/, '$1');
      const description = clean(docs.map((doc) => commentOf(doc.comment)).join(' '));
      if (description) prop.description = description;
      return prop;
    });

    const manifest = {
      name,
      purpose: clean(one('purpose')),
      category: category(one('category'), file, name),
      import: `import { ${name} } from '@legendui/react';`,
      source: `${SRC}/${file}`,
      add: `npx @legendui/cli add ${kebab(file.replace(/\.tsx$/, ''))}`,
      props,
      variants,
      whenToUse: some('use'),
      whenNotToUse: some('avoid'),
      accessibility: some('a11y'),
      example: one('example'),
      mistake: one('mistake'),
    };
    const heritage = node.heritageClauses?.flatMap((clause) => clause.types.map((type) => clean(type.getText(source))));
    if (heritage?.length) manifest.extends = heritage;
    manifests.push(manifest);
  });
  return manifests;
}

/**
 * The decision map: every component's "when to use" lines, sorted by job, so an agent can go from what it needs
 * to do to the component that does it. A "when not to use" line that names another component becomes the
 * "Instead" column. Built from the manifests, so the two can't disagree.
 */
function decisionMap(manifests) {
  const cell = (text) => text.replace(/\.$/, '').replace(/\|/g, '\|');
  // "More than one line of text. Use TextArea." points somewhere else; "Colour." does not, and stays in the manifest.
  const pointer = /^(.+?)\.\s+Use\s+(.+)$/;
  const lines = [
    '# Decision map',
    '',
    'Find the job you need done, use the component beside it, then read its manifest in `manifests/`. "Instead"',
    'names a nearby job that belongs to a different component. What a component must never do is in its manifest.',
    '',
    'Generated by scripts/manifests.mjs from the manifests. Do not edit.',
  ];
  for (const group of CATEGORIES) {
    const members = manifests.filter((m) => m.category === group);
    if (members.length === 0) continue;
    lines.push('', `## ${group}`, '', '| The job | Use | Instead |', '|---|---|---|');
    for (const m of members) {
      const instead = m.whenNotToUse
        .map((line) => pointer.exec(line))
        .filter(Boolean)
        .map(([, job, use]) => `${cell(job)}: use ${cell(use)}`)
        .join('. ');
      // A line that starts with a prop is a tip on how to use the component, not a job. It stays in the manifest.
      const jobs = m.whenToUse.filter((line) => !/^(`|Pass\s)/.test(line));
      jobs.forEach((job, index) => lines.push(`| ${cell(job)} | ${m.name} | ${index === 0 ? instead : ''} |`));
    }
  }
  const notBuilt = JSON.parse(readFileSync(join(root, 'not-built.json'), 'utf8'));
  lines.push(
    '',
    '## Not built',
    '',
    'Legend UI does not have these, so do not look for them. If the suggestion does not fit the job, build a',
    '`NewPart` and say why (rule 13).',
    '',
    '| You may be looking for | Do this |',
    '|---|---|',
    ...notBuilt.map((item) => `| ${cell(item.name)} | ${cell(item.instead)} |`),
    '',
  );
  return lines.join('\n');
}

export function buildManifests() {
  const files = readdirSync(join(root, SRC)).filter((file) => file.endsWith('.tsx')).sort();
  const manifests = files.flatMap(readFile).sort((a, b) => a.name.localeCompare(b.name));
  const out = {};
  for (const manifest of manifests) {
    out[`manifests/${kebab(manifest.name)}.json`] = `${JSON.stringify(manifest, null, 2)}\n`;
  }

  const patternLines = (folder) =>
    readdirSync(join(root, folder))
      .filter((file) => file.endsWith('.md'))
      .sort()
      .map((file) => {
        const text = readFileSync(join(root, folder, file), 'utf8');
        const title = /^# (.+)$/m.exec(text)?.[1] ?? file;
        const summary = clean(text.split(/\r?\n\r?\n/)[1] ?? '');
        return `- [${title}](${folder}/${file}): ${summary}`;
      });

  out['decision-map.md'] = decisionMap(manifests);

  out['llms.txt'] = [
    '# Legend UI',
    '',
    '> A UI kit for tech-focused apps: infrastructure, developer tools, data and AI products. Calm by default,',
    '> in three themes from outlined to filled, honest about AI, safe by design, and built so an agent can follow its rules.',
    '',
    'Read AGENTS.md first: thirteen rules, each enforced by a check. Then find each job in decision-map.md, and read the manifest of each component you use.',
    'Created by Kai Ho. PolyForm Shield licence: use it in any product that does not compete with Legend UI, and keep the notice in LICENSE with any copy.',
    'Generated by scripts/manifests.mjs. Do not edit.',
    '',
    '## Start here',
    '',
    '- [AGENTS.md](AGENTS.md): The rules for agents and the check that enforces each one, the steps to build an app with the kit, and what to do when stuck',
    '- [decision-map.md](decision-map.md): Every component by the job it does, and what Legend UI does not have',
    '- [writing.md](writing.md): The rules for every word a person reads: voice, names, buttons, states, numbers and dates',
    '- [themes.md](themes.md): The three themes, how to choose one, what a theme may change and how to make your own',
    '- [motion.md](motion.md): What may move, what never does, and what happens when someone asks for less motion',
    '- [BRIEF.md](BRIEF.md): What Legend UI is and why each rule exists',
    '- [Tokens](packages/core/tokens.flat.json): Every token with its CSS variable, its dark and light values, and its values in each theme that changes it',
    '',
    '## Components',
    '',
    ...manifests.map((m) => `- [${m.name}](manifests/${kebab(m.name)}.json): ${m.category}. ${m.purpose}`),
    '',
    '## Patterns',
    '',
    'The chatbot, input and agent patterns are based on the pattern collections at AI UX Playground (https://aiuxplayground.com/). Keep that credit when you reuse or change one.',
    '',
    ...patternLines('patterns'),
    '',
    '## Chatbot patterns',
    '',
    ...patternLines('patterns/chatbot'),
    '',
    '## Input patterns',
    '',
    ...patternLines('patterns/inputs'),
    '',
    '## Agent patterns',
    '',
    ...patternLines('patterns/agents'),
    '',
  ].join('\n');
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = buildManifests();
  for (const stale of readdirSync(join(root, 'manifests'))) {
    if (!files[`manifests/${stale}`]) rmSync(join(root, 'manifests', stale));
  }
  for (const [file, content] of Object.entries(files)) writeFileSync(join(root, file), content);
  const count = Object.keys(files).filter((file) => file.startsWith('manifests/')).length;
  console.log(`wrote ${count} manifests, decision-map.md and llms.txt`);
}
