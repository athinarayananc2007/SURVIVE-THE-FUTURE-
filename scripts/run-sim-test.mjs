import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const outFile = path.join(process.cwd(), 'scripts/.tmp-engine-bundle.mjs');

await build({
  entryPoints: ['scripts/sim-entry.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: outFile,
  logLevel: 'silent',
});

const mod = await import(pathToFileURL(outFile).href);
mod.runSimTests();
fs.rmSync(outFile, { force: true });
