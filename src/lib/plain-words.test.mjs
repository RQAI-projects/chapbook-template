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

// A theme's words reach visitors too: its demo tagline fills an empty one on every new blog
// (index.astro), and its name and description show where looks are chosen (round D review).
test('no long dashes in the themes’ own words', () => {
  const themes = JSON.parse(readFileSync(join(src, 'data/themes.json'), 'utf8')), found = [];
  const walk = (v, at) => { if (typeof v === 'string') { if (/[—–]/.test(v)) found.push(`${at}: ${v.slice(0, 80)}`); } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!k.startsWith('$')) walk(x, `${at}.${k}`); };
  walk(themes, 'themes.json');
  assert.deepEqual(found, []);
});
