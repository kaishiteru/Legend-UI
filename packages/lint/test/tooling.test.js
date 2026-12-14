// @vitest-environment node
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildManifests } from '../../../scripts/manifests.mjs';
import { findNewParts, group } from '../../../scripts/new-parts.mjs';
import { THEMEABLE, buildTokens, readThemes, readTokens, themeProblems } from '../../../tokens/build.mjs';

describe('themes', () => {
  const tokens = readTokens();
  const css = buildTokens()['packages/core/tokens.css'];
  const blockOf = (selector) => css.slice(css.indexOf(`${selector} {`)).split('}')[0];
  const names = (text) => [...text.matchAll(/--lgd-[\w-]+(?=:)/g)].map(([name]) => name).sort();

  it('builds three sound themes, techie first and by default', () => {
    expect(themeProblems()).toEqual([]);
    expect(readThemes().map((theme) => theme.name)).toEqual(['techie', 'consumer', 'enterprise']);
    expect(css).toContain(":root,\n[data-theme='techie'] {");
  });

  it('gives every theme the same set of variables, so a theme is whole wherever it is set', () => {
    const techie = names(blockOf("[data-theme='techie']"));
    expect(techie.length).toBeGreaterThan(50);
    expect(names(blockOf("[data-theme='enterprise']"))).toEqual(techie);
    expect(names(blockOf("[data-theme='consumer']"))).toEqual(techie);
  });

  it('changes only the themeable groups, and keeps the meanings of red, yellow and green', () => {
    for (const token of tokens) {
      if (!THEMEABLE.includes(token.path[0])) expect(token.changedIn, token.name).toEqual([]);
    }
    for (const name of ['color.critical', 'color.caution', 'color.success']) {
      expect(tokens.find((token) => token.name === name).changedIn, name).toEqual([]);
    }
  });

  it('writes a colour once for both modes, and the mode is only a colour scheme', () => {
    expect(blockOf("[data-theme='enterprise']")).toContain('--lgd-color-action: light-dark(#171717, #ededed);');
    expect(blockOf("[data-mode='light']").trim()).toBe("[data-mode='light'] {\n  color-scheme: light;");
    expect(css).toContain("[data-mode='auto'] {\n  color-scheme: light dark;");
  });
});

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
