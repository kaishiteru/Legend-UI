// Joins the per-component CSS files, in the order styles.css imports them, into dist/styles.css.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const index = readFileSync('src/styles.css', 'utf8');
const files = [...index.matchAll(/@import '\.\/(.+?)';/g)].map((match) => match[1]);
mkdirSync('dist', { recursive: true });
const notice = '/*! Legend UI, created by Kai Ho. Required Notice: Copyright (c) 2026 Kai Ho. PolyForm Shield 1.0.0: https://polyformproject.org/licenses/shield/1.0.0 */';
writeFileSync('dist/styles.css', [notice, ...files.map((file) => readFileSync(`src/${file}`, 'utf8'))].join('\n'));
console.log(`wrote dist/styles.css from ${files.length} files`);
