// Scores every build in agent-test/runs/ with the kit's own lint rules, and counts the parts each agent
// labelled. Run it from the repo root: node agent-test/score.mjs  (add --json for the raw numbers)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ESLint } from 'eslint';
import stylelint from 'stylelint';
import tseslint from 'typescript-eslint';
import legend from '../packages/lint/index.js';
import plugins, { recommended } from '../packages/lint/stylelint.js';
import { findNewParts, group } from '../scripts/new-parts.mjs';

const RUNS = 'agent-test/runs';
// What each lint rule counts as, in the table.
const COLUMNS = {
  'legend/no-unlabelled-part': 'unlabelled',
  'legend/new-part-needs-label': 'badLabels',
  'legend/no-raw-color': 'rawValues',
  'legend/spacing-scale': 'rawValues',
  'legend/font-size-roles': 'rawValues',
  'legend/known-token': 'unknownTokens',
  'legend/badge-tone': 'otherRules',
  'legend/destructive-needs-safety': 'otherRules',
  'legend/ai-needs-label': 'otherRules',
};

const eslint = new ESLint({
  // A build may have no TypeScript in it at all; that is a result, not an error.
  errorOnUnmatchedPattern: false,
  overrideConfigFile: true,
  overrideConfig: [
    {
      files: ['**/*.{ts,tsx}'],
      languageOptions: { parser: tseslint.parser, parserOptions: { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true } } },
      ...legend.configs.recommended,
    },
  ],
});

async function score(run) {
  const folder = join(RUNS, run);
  const files = readdirSync(folder);
  const row = { run, unlabelled: 0, badLabels: 0, rawValues: 0, unknownTokens: 0, otherRules: 0, restyles: 0, inlineStyles: 0, newParts: 0, cssLines: 0 };
  const detail = { unlabelledClasses: new Set(), otherRules: new Set(), parts: [], components: new Set() };

  for (const result of await eslint.lintFiles([`${folder}/**/*.{ts,tsx}`])) {
    for (const message of result.messages) {
      const column = COLUMNS[message.ruleId];
      if (!column) continue;
      // A restyled component is reported by the same rule as an unlabelled class, but it is a different mistake.
      if (message.messageId === 'restyle') row.restyles += 1;
      else row[column] += 1;
      if (message.ruleId === 'legend/no-unlabelled-part') detail.unlabelledClasses.add(/The class "([^"]+)"/.exec(message.message)?.[1] ?? '?');
      if (column === 'otherRules') detail.otherRules.add(message.ruleId);
    }
  }

  for (const file of files.filter((name) => name.endsWith('.css'))) {
    const code = readFileSync(join(folder, file), 'utf8');
    row.cssLines += code.split('\n').filter((line) => line.trim()).length;
    const { results } = await stylelint.lint({ code, config: { plugins, rules: recommended } });
    for (const warning of results[0].warnings) {
      const column = COLUMNS[warning.rule];
      if (column) row[column] += 1;
    }
  }

  for (const file of files.filter((name) => name.endsWith('.tsx'))) {
    const code = readFileSync(join(folder, file), 'utf8');
    row.inlineStyles += (code.match(/\sstyle=\{/g) ?? []).length;
    for (const [, names] of code.matchAll(/import\s*\{([^}]+)\}\s*from\s*'@legend-ui\/react'/g)) {
      for (const name of names.split(',')) if (name.trim() && !name.includes('type ')) detail.components.add(name.trim());
    }
  }

  detail.parts = group(findNewParts([folder]));
  row.newParts = detail.parts.length;
  return { row, detail };
}

if (!existsSync(RUNS)) {
  console.log('No builds yet. Each build goes in its own folder under agent-test/runs/.');
  process.exit(0);
}

const runs = readdirSync(RUNS).sort();
const scored = [];
for (const run of runs) scored.push(await score(run));

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(scored.map(({ row, detail }) => ({ ...row, unlabelledClasses: [...detail.unlabelledClasses], parts: detail.parts, components: [...detail.components].sort() })), null, 2));
} else {
  const head = ['Build', 'Unlabelled classes', 'Labelled new parts', 'Raw values', 'Unknown tokens', 'Restyles', 'Inline styles', 'Other rules broken', 'CSS lines'];
  console.log(`| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|`);
  for (const { row } of scored) {
    console.log(`| ${[row.run, row.unlabelled, row.newParts, row.rawValues, row.unknownTokens, row.restyles, row.inlineStyles, row.otherRules + row.badLabels, row.cssLines].join(' | ')} |`);
  }
  for (const { row, detail } of scored) {
    console.log(`\n${row.run}`);
    console.log(`  Components used: ${[...detail.components].sort().join(', ') || 'none'}`);
    if (detail.parts.length) console.log(`  New parts: ${detail.parts.map((part) => `${part.name}${part.base ? ` (from ${part.base})` : ''}`).join(', ')}`);
    if (detail.unlabelledClasses.size) console.log(`  Unlabelled classes: ${[...detail.unlabelledClasses].slice(0, 12).join(', ')}${detail.unlabelledClasses.size > 12 ? ', …' : ''}`);
    if (detail.otherRules.size) console.log(`  Other rules broken: ${[...detail.otherRules].join(', ')}`);
  }
}
