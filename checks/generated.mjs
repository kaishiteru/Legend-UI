// Generated-files check: token outputs, manifests and llms.txt are regenerated and must be identical
// to what is committed. Fix a failure by running `npm run generate`, never by editing the output.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildManifests } from '../scripts/manifests.mjs';
import { buildTokens, root } from '../tokens/build.mjs';

const normalise = (text) => text.replace(/\r\n/g, '\n');
const expected = { ...buildTokens(), ...buildManifests() };
const problems = [];

for (const [file, content] of Object.entries(expected)) {
  const path = join(root, file);
  if (!existsSync(path)) problems.push(`${file} is missing`);
  else if (normalise(readFileSync(path, 'utf8')) !== normalise(content)) problems.push(`${file} is out of date`);
}
for (const file of readdirSync(join(root, 'manifests'))) {
  if (!expected[`manifests/${file}`]) problems.push(`manifests/${file} has no component any more`);
}

if (problems.length) {
  console.error(`Generated files: ${problems.length} problem(s)\n${problems.map((line) => `  ${line}`).join('\n')}\nRun "npm run generate" and commit the result.`);
  process.exit(1);
}
console.log(`Generated files: ${Object.keys(expected).length} files match their source`);
