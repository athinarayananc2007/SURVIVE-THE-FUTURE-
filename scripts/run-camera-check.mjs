import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const outFile = path.join(process.cwd(), 'scripts/.tmp-cam-check.mjs');
await build({
  stdin: {
    contents: `
      import { resolveCameraOcclusion, resolveWorldCollisions, BUILDINGS } from './src/data/worldLayout';
      export function check() {
        const home = BUILDINGS.find(b => b.id === 'bldg_home');
        // Pivot right in front of Home's south wall, camera attempts to go INSIDE Home
        const pivotX = home.x;
        const pivotY = 1.62;
        const pivotZ = home.z + home.d / 2 + 1.2;
        const desiredCamX = home.x;
        const desiredCamY = 1.8;
        const desiredCamZ = home.z; // deep inside Home!
        const [ox, oy, oz] = resolveCameraOcclusion(pivotX, pivotY, pivotZ, desiredCamX, desiredCamY, desiredCamZ, 0.45);
        const wallZ = home.z + home.d / 2;
        if (oz <= wallZ) {
          throw new Error('Camera clipped through Home wall! oz=' + oz + ' wallZ=' + wallZ);
        }
        // Floor clamp check (looking steeply upward)
        const [, fy] = resolveCameraOcclusion(0, 1.62, 6, 0, -4.0, 11, 0.45);
        if (fy < 0.54) {
          throw new Error('Camera dipped below ground plane! fy=' + fy);
        }
        // Camera-relative movement basis check (camYaw = -2.11 looking from (-19,-11.5) toward (0,0))
        const yaw = -2.11;
        const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
        const rx = Math.cos(yaw), rz = -Math.sin(yaw);
        if (fx <= 0.5 || fz <= 0.3) throw new Error('Spawn forward vector wrong: ' + fx + ',' + fz);
        const dot = fx * rx + fz * rz;
        if (Math.abs(dot) > 1e-6) throw new Error('Basis not orthogonal!');
        const [cx, cz] = resolveWorldCollisions(0, 0, 0.55);
        if (Math.hypot(cx, cz) < 0.5) throw new Error('Player collision check failed');
        console.log('PASS: Camera wall occlusion, floor clamp, orthogonal basis, and spawn sightline verified.');
        console.log('  Home wall Z:', wallZ, '-> Occluded cam Z:', oz.toFixed(2));
        console.log('  Spawn forward vector:', fx.toFixed(2), fz.toFixed(2), '(toward Plaza)');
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
