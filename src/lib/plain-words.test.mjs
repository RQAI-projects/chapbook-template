// The design's own words that reach a website have no long dashes (owner's wording rule; round D).
// Comments are not words a visitor reads, and a dash drawn as decoration (aria-hidden) is not a word.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = fileURLToPath(new URL('..', import.meta.url));
const files = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? files(p) : p.endsWith('.astro') ? [p] : []; });
const words = (text) => text.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1').replace(/<span[^>]*aria-hidden="true"[^>]*>[—–]<\/span>/g, '');

test('no long dashes in the words the design shows visitors', () => {
  const found = [];
  for (const f of ['pages', 'components', 'layouts'].flatMap((d) => files(join(src, d)))) {
    words(readFileSync(f, 'utf8')).split('\n').forEach((line, i) => { if (/[—–]/.test(line)) found.push(`${f.slice(src.length)}: ${line.trim().slice(0, 120)}`); });
  }
  assert.deepEqual(found, []);
});
