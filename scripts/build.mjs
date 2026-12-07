import { build } from 'esbuild';

await build({
  entryPoints: ['extension/src/content.js', 'extension/src/background.js'],
  outdir: 'extension/dist',
  bundle: true,
  format: 'iife',
  define: { 'process.env.VITEST': 'false' },
  logLevel: 'info',
});
