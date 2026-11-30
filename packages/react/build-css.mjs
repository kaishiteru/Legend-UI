// Joins the per-component CSS files, in the order styles.css imports them, into dist/styles.css.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const index = readFileSync('src/styles.css', 'utf8');
const files = [...index.matchAll(/@import '\.\/(.+?)';/g)].map((match) => match[1]);
mkdirSync('dist', { recursive: true });
writeFileSync('dist/styles.css', files.map((file) => readFileSync(`src/${file}`, 'utf8')).join('\n'));
console.log(`wrote dist/styles.css from ${files.length} files`);
