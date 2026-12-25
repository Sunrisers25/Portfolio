import { copyFile, mkdir, readdir } from 'node:fs/promises';
import { build } from 'esbuild';

const output = new URL('./dist/', import.meta.url);
const root = new URL('./', import.meta.url);
const pages = new Set(['index.html', 'engineering-lab.css', 'constellation.html']);
const assets = (await readdir(root, { withFileTypes: true }))
  .filter(entry => entry.isFile() && (pages.has(entry.name) || /\.(?:pdf|png|jpe?g|webp|ico)$/i.test(entry.name)));

await mkdir(output, { recursive: true });
await Promise.all(assets.map(({ name }) =>
  copyFile(new URL(encodeURIComponent(name), root), new URL(encodeURIComponent(name), output))
));
await copyFile(new URL('./node_modules/lenis/dist/lenis.css', root), new URL('portfolio-motion.css', output));

await build({
  entryPoints: { 'portfolio-motion': 'src/portfolio-motion.ts' },
  bundle: true,
  splitting: true,
  format: 'esm',
  outdir: 'dist',
  chunkNames: 'assets/[name]-[hash]',
  target: 'es2022',
  minify: true,
  legalComments: 'linked',
  logLevel: 'info'
});
