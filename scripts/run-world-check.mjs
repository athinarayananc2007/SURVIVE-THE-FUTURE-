import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const outFile = path.join(process.cwd(), 'scripts/.tmp-world-check.mjs');
await build({
  stdin: {
    contents: `
      import { ALL_COLLIDERS, INTERACTIVE_STATIONS, NPCS, SPAWN_POSITION, resolveWorldCollisions } from './src/data/worldLayout';
      function isInside(x, z, pad = 0.4) {
        for (const b of ALL_COLLIDERS) {
          if (Math.abs(x - b.x) < b.w / 2 + pad && Math.abs(z - b.z) < b.d / 2 + pad) {
            return b.label;
          }
        }
        return null;
      }
      export function check() {
        const errors = [];
        const spHit = isInside(SPAWN_POSITION[0], SPAWN_POSITION[2], 0.55);
        if (spHit) errors.push('SPAWN collides with ' + spHit);
        for (const s of INTERACTIVE_STATIONS) {
          const hit = isInside(s.x, s.z, 0.25);
          if (hit) errors.push('Station ' + s.id + ' inside ' + hit);
        }
        for (const n of NPCS) {
          const hit = isInside(n.x, n.z, 0.35);
          if (hit) errors.push('NPC ' + n.name + ' inside ' + hit);
        }
        // Test pushing out from building center
        const [rx, rz] = resolveWorldCollisions(0, 0, 0.55);
        if (isInside(rx, rz, 0.5)) errors.push('Collision push failed at fountain center');
        if (errors.length) {
          console.error('WORLD LAYOUT FAIL:', errors);
          process.exit(1);
        }
        console.log('PASS: Spawn, ' + INTERACTIVE_STATIONS.length + ' stations, ' + NPCS.length + ' NPCs, and collision math verified clear.');
      }
    `,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: outFile,
  logLevel: 'silent',
});

const mod = await import(pathToFileURL(outFile).href);
mod.check();
fs.rmSync(outFile, { force: true });
