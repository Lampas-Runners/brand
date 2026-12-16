import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../styles/brand.css', import.meta.url), 'utf8');
const tokens = readFileSync(new URL('../styles/tokens.css', import.meta.url), 'utf8');

test('Brand token import is a bundler-resolvable relative stylesheet', () => {
  const imports = [...css.matchAll(/@import\s+["']([^"']+)["']\s*;/g)].map(match => match[1]);
  assert.deepEqual(imports.filter(path => path.startsWith('./tokens.css')), ['./tokens.css']);
  for (const token of ['--lr-color-beige', '--lr-color-gold', '--lr-font-body', '--lr-font-heading', '--lr-page-gutter', '--lr-content-width', '--lr-hero-padding-top']) {
    assert.ok(tokens.includes(token + ':'), `Missing ${token}`);
  }
});
