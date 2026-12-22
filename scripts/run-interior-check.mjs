import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const outFile = path.join(process.cwd(), 'scripts/.tmp-interior-check.mjs');
await build({
  stdin: {
    contents: `
      import { BUILDING_INTERIORS, resolveInteriorCollisions } from './src/data/BuildingRegistry';
      import { ALL_COLLIDERS } from './src/data/worldLayout';

      function insideBox(x, z, box, pad = 0.25) {
        return Math.abs(x - box.x) < box.w / 2 + pad && Math.abs(z - box.z) < box.d / 2 + pad;
      }

      export function check() {
        const errors = [];
        if (BUILDING_INTERIORS.length !== 8) {
          errors.push('Expected 8 building interiors, got ' + BUILDING_INTERIORS.length);
        }

        let shopCounterCount = 0;
        for (const b of BUILDING_INTERIORS) {
          // 1. Exterior door must NOT be inside any building collider
          for (const col of ALL_COLLIDERS) {
            if (insideBox(b.doorX, b.doorZ, col, 0.2)) {
              errors.push(b.name + ' exterior door inside ' + col.label);
            }
            if (insideBox(b.returnX, b.returnZ, col, 0.2)) {
              errors.push(b.name + ' return spawn inside ' + col.label);
            }
          }

          // 2. Interior spawn & exit must be inside room bounds and not inside furniture
          if (Math.abs(b.spawnX) >= b.halfW || Math.abs(b.spawnZ) >= b.halfD) {
            errors.push(b.name + ' interior spawn outside room bounds');
          }
          for (const furn of b.colliders) {
            if (insideBox(b.spawnX, b.spawnZ, furn, 0.35)) {
              errors.push(b.name + ' spawn collides with furniture ' + furn.label);
            }
            if (insideBox(b.exitX, b.exitZ, furn, 0.3)) {
              errors.push(b.name + ' exit collides with furniture ' + furn.label);
            }
          }

          // 3. Only Shop should contain shop_finance checkout object!
          for (const obj of b.objects) {
            if (obj.kind === 'shop_finance') {
              shopCounterCount++;
              if (b.buildingId !== 'bldg_shop') {
                errors.push('UNRELATED BUILDING HAS shop_finance: ' + b.buildingId);
              }
            }
          }

          // 4. Test interior collision clamping
          const [cx, cz] = resolveInteriorCollisions(b, 999, -999, 0.5);
          if (cx > b.halfW || cz < -b.halfD) {
            errors.push(b.name + ' interior wall clamp failed');
          }
        }

        if (shopCounterCount !== 1) {
          errors.push('Expected exactly 1 shop_finance counter, found ' + shopCounterCount);
        }

        if (errors.length) {
          console.error('INTERIOR AUDIT FAILED:', errors);
          process.exit(1);
        }
        console.log('PASS: All 8 building interiors, exterior doors, exit doors, and furniture colliders verified clear.');
        console.log('PASS: Only bldg_shop contains shop_finance checkout counter (zero unrelated shop popups).');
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
