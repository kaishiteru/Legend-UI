// @vitest-environment node
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { add, registry } from '../bin/legend-ui.mjs';

let cwd;
beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'legend-ui-'));
});
afterEach(() => rmSync(cwd, { recursive: true, force: true }));

describe('legend-ui add', () => {
  it('knows every component by file name and by export name', () => {
    const entries = registry();
    expect(entries.get('button')).toBe('Button.tsx');
    expect(entries.get('lead-row')).toBe('Row.tsx');
    expect(entries.get('page-head')).toBe('Page.tsx');
    expect(entries.get('tile-group')).toBe('StatusTile.tsx');
  });

  it('copies a component with its styles, its dependencies and the core CSS', () => {
    const result = add(['confirm-sheet'], { cwd });
    const files = readdirSync(join(cwd, 'src/components/legend')).sort();
    expect(files).toEqual(
      ['Button.css', 'Button.tsx', 'ConfirmSheet.tsx', 'LICENSE', 'Sheet.css', 'Sheet.tsx', 'base.css', 'cx.ts', 'legend.css', 'tokens.css'].sort(),
    );
    expect(result.skipped).toEqual([]);
  });

  it('puts the licence beside the components it copies', () => {
    add(['badge'], { cwd, dir: 'ui' });
    const licence = readFileSync(join(cwd, 'ui/LICENSE'), 'utf8');
    expect(licence).toContain('Required Notice: Copyright (c) 2026 Kai Ho');
    expect(licence).toContain('PolyForm Shield License 1.0.0');
  });

  it('keeps files that were changed unless asked to overwrite', () => {
    add(['badge'], { cwd, dir: 'ui' });
    writeFileSync(join(cwd, 'ui/Badge.tsx'), '// mine');
    expect(add(['badge'], { cwd, dir: 'ui' }).skipped).toContain('Badge.tsx');
    expect(readFileSync(join(cwd, 'ui/Badge.tsx'), 'utf8')).toBe('// mine');
    add(['badge'], { cwd, dir: 'ui', overwrite: true });
    expect(readFileSync(join(cwd, 'ui/Badge.tsx'), 'utf8')).toContain('export function Badge');
  });

  it('says what to do when the name is unknown', () => {
    expect(() => add(['datepicker'], { cwd })).toThrow(/legend-ui list/);
  });
});
