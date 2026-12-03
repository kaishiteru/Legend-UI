// @vitest-environment node
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildManifests } from '../../../scripts/manifests.mjs';
import { findNewParts, group } from '../../../scripts/new-parts.mjs';

describe('decision map', () => {
  const map = buildManifests()['decision-map.md'];

  it('has a row for every component, found by its job', () => {
    const names = readdirSync('manifests').map((file) => JSON.parse(readFileSync(join('manifests', file), 'utf8')).name);
    expect(names.length).toBeGreaterThan(60);
    for (const name of names) expect(map, `${name} is missing from the decision map`).toContain(`| ${name} |`);
  });

  it('turns a "when not to use" line that names another component into "Instead"', () => {
    expect(map).toMatch(/\| Short free text: a name, a search, an email address \| Field \| More than one line of text: use TextArea/);
  });

  it('leaves prop tips out, and lists what the kit does not have', () => {
    expect(map).not.toContain('| Pass `open`');
    expect(map).toContain('## Not built');
    expect(map).toContain('| Pagination with page numbers | Use a Pager |');
    // What has since been built is found by its job, not listed as missing.
    expect(map).not.toContain('| Command palette |');
    expect(map).toContain('| CommandBar |');
  });
});

describe('new parts report', () => {
  it('finds every NewPart with its label and groups repeats, most used first', () => {
    const folder = mkdtempSync(join(tmpdir(), 'legend-new-parts-'));
    writeFileSync(
      join(folder, 'A.tsx'),
      `export const A = () => (
        <NewPart name="signature-pad" job="Let the driver sign for a delivery" why="No component takes freehand drawing"><canvas /></NewPart>
      );`,
    );
    writeFileSync(
      join(folder, 'B.tsx'),
      `export const B = () => (<>
        <NewPart name="signature-pad" job="Let the driver sign for a delivery" why="No component takes freehand drawing" />
        <NewPart name="message-field" base="Field" job={"Write a message with several lines"} why={reason} />
      </>);`,
    );
    const parts = group(findNewParts([folder], folder));
    expect(parts.map((part) => [part.name, part.where.length])).toEqual([
      ['signature-pad', 2],
      ['message-field', 1],
    ]);
    expect(parts[0].where).toEqual(['A.tsx:2', 'B.tsx:2']);
    expect(parts[1]).toMatchObject({ base: 'Field', job: 'Write a message with several lines', why: '(computed)' });
  });
});
