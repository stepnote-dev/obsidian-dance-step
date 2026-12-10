import fs from 'node:fs';
import { builtinModules } from 'node:module';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

// Node's built-in modules, under their bare and node: names, are left to the runtime.
const builtins = [...builtinModules, ...builtinModules.map((m) => `node:${m}`)];

const mode = process.argv[2] ?? 'dev';
const prod = mode === 'production';

// Obsidian loads styles.css from the plugin folder: it is the library's stylesheet as is.
const stylesheet = fileURLToPath(import.meta.resolve('@stepnote/core/styles.css'));
const copyStyles = () => fs.copyFileSync(stylesheet, 'styles.css');
copyStyles();
if (!prod) fs.watchFile(stylesheet, { interval: 500 }, copyStyles);

const context = await esbuild.context({
  banner: { js: '/* Dance Step (Stepnote) for Obsidian. AGPL-3.0-only. */' },
  entryPoints: ['src/main.ts'],
  bundle: true,
  external: ['obsidian', 'electron', '@codemirror/*', '@lezer/*', ...builtins],
  format: 'cjs',
  target: 'es2020',
  logLevel: 'info',
  sourcemap: prod ? false : 'inline',
  treeShaking: true,
  minify: prod,
  outfile: 'main.js',
});

if (prod) {
  await context.rebuild();
  process.exit(0);
} else {
  await context.watch();
}
