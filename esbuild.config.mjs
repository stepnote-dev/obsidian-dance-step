import process from 'node:process';
import builtins from 'builtin-modules';
import esbuild from 'esbuild';

const mode = process.argv[2] ?? 'dev';
const prod = mode === 'production';

if (mode === 'preview') {
  // Standalone browser bundle of the core + renderer + player, for dev/preview.html.
  await esbuild.build({
    entryPoints: ['dev/preview-entry.ts'],
    bundle: true,
    format: 'iife',
    target: 'es2020',
    outfile: 'dev/preview.js',
    logLevel: 'info',
  });
  process.exit(0);
}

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
