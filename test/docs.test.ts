// Every stepnote block in the plugin's docs and sample vault builds without errors.
// The notation itself is tested in @stepnote/core.
import fs from 'node:fs';
import path from 'node:path';
import { build, extractBlocks, type FigureSource, frontMatterAliases, makeLibrary, NoteLibrary, recordSource } from '@stepnote/core';
import { describe, expect, it } from 'vitest';

const root = path.resolve(import.meta.dirname, '..');
const walk = (d: string): string[] =>
  fs
    .readdirSync(d, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.md') ? [path.join(d, e.name)] : []));

describe('documentation examples', () => {
  const docs = ['docs/plugin.md', 'README.md'].map((p) => path.join(root, p)).concat(walk(path.join(root, 'examples/vault')));
  const rel = (p: string) => path.relative(root, p);
  const blocks = docs.flatMap((p) => extractBlocks(fs.readFileSync(p, 'utf8')).map((src) => ({ p: rel(p), src })));
  // the vault's notes by path (for [[Note#Heading]] links), then every block by name
  const notes = new NoteLibrary(
    docs.map((p) => {
      const text = fs.readFileSync(p, 'utf8');
      return { path: rel(p), text, aliases: frontMatterAliases(text) };
    }),
  );
  const names = recordSource(makeLibrary(blocks.map((b) => b.src)));
  // a doc's own blocks first (docs show whole notes inside ````markdown fences)
  const local = new Map(docs.map((p) => [rel(p), recordSource(makeLibrary(blocks.filter((b) => b.p === rel(p)).map((b) => b.src)))]));
  const lib: FigureSource = {
    find: (l, from) => {
      for (const src of [local.get(from ?? ''), notes, names]) {
        const r = src?.find(l, from);
        if (r?.fig) return r;
      }
      return names.find(l, from);
    },
  };

  it('has examples', () => expect(blocks.length).toBeGreaterThan(5));
  for (const [k, b] of blocks.entries()) {
    it(`${b.p} block ${k + 1} has no errors`, () => {
      const m = build(b.src, lib, { couple: true, from: b.p });
      const intentional = /Broken|mistakes/i.test(b.src);
      // the docs repeat figures from file to file on purpose, so duplicate names are expected;
      // docs/plugin.md links a front-matter alias of a note it only shows, so it finds the sample vault's figure
      const diag = m.diag.filter((d) => d.code !== 'SN088' && !(b.p === 'docs/plugin.md' && d.msg.includes('"Box step"')));
      if (!intentional) expect(diag.map((d) => `${d.code}@${d.line} ${d.msg}`)).toEqual([]);
    });
  }
});
