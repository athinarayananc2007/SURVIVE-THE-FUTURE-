import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const outFile = path.join(process.cwd(), 'scripts/.tmp-vehicle-check.mjs');
await build({
  stdin: {
    contents: `
      import {
        ALL_COLLIDERS,
        BUILDINGS,
        isPointOnRoad,
        resolveWorldCollisions,
      } from './src/data/worldLayout';
      import {
        createInitialVehicles,
        resolveDynamicVehicleCollisions,
        stepVehicles,
      } from './src/game3d/vehiclePhysics';

      function insideBox(x, z, box, pad = 0.8) {
        return Math.abs(x - box.x) < box.w / 2 + pad && Math.abs(z - box.z) < box.d / 2 + pad;
      }

      function verifyAtFrameRate(dt, steps, label) {
        const vehicles = createInitialVehicles();
        let t = 0;
        let signalStops = 0;

        for (let step = 0; step < steps; step++) {
          t += dt;
          // Player parked safely at Home sidewalk
          stepVehicles(vehicles, dt, t, -19.5, -15.6);

          for (let i = 0; i < vehicles.length; i++) {
            const v = vehicles[i];
            if (v.stoppedReason === 'signal') signalStops++;

            if (!isPointOnRoad(v.x, v.z, 0.05)) {
              throw new Error(label + ': ' + v.id + ' left road at (' + v.x.toFixed(2) + ',' + v.z.toFixed(2) + ')');
            }
            for (const b of BUILDINGS) {
              if (insideBox(v.x, v.z, b, 0.7)) {
                throw new Error(label + ': ' + v.id + ' penetrated building ' + b.label);
              }
            }
            for (const col of ALL_COLLIDERS) {
              if (insideBox(v.x, v.z, col, 0.3)) {
                throw new Error(label + ': ' + v.id + ' hit obstacle ' + col.label);
              }
            }
            for (let j = i + 1; j < vehicles.length; j++) {
              const other = vehicles[j];
              const d = Math.hypot(v.x - other.x, v.z - other.z);
              if (d < 2.2) {
                throw new Error(label + ': Vehicle collision ' + v.id + ' & ' + other.id + ' dist=' + d.toFixed(2));
              }
            }
          }
        }
        return { signalStops };
      }

      export function check() {
        const r30 = verifyAtFrameRate(1 / 30, 1200, '30FPS');
        const r144 = verifyAtFrameRate(1 / 144, 3200, '144FPS');

        // Test player detection braking: place player directly in front of car_1
        const cars = createInitialVehicles();
        const c1 = cars[0];
        const testPx = c1.x + Math.sin(c1.yaw) * 4.0;
        const testPz = c1.z + Math.cos(c1.yaw) * 4.0;
        for (let s = 0; s < 40; s++) {
          stepVehicles(cars, 0.03, s * 0.03, testPx, testPz);
        }
        if (cars[0].stoppedReason !== 'player' && cars[0].speed > 0.5) {
          throw new Error('Car did not brake for player in lane! speed=' + cars[0].speed);
        }

        // Test player cannot walk inside parked car or moving car
        const [px, pz] = resolveDynamicVehicleCollisions(cars, c1.x, c1.z, 0.55);
        if (Math.hypot(px - c1.x, pz - c1.z) < 0.9) {
          throw new Error('Player collision push out of moving car failed');
        }
        const [tx, tz] = resolveWorldCollisions(-8.6, -16.2, 0.55);
        if (Math.hypot(tx + 8.6, tz + 16.2) < 0.5) {
          throw new Error('Player walked through tree collider!');
        }

        console.log('PASS: 30 FPS (1200 ticks) & 144 FPS (3200 ticks) vehicle simulation verified.');
        console.log('  0 road departures, 0 building hits, 0 obstacle hits, 0 car-to-car collisions.');
        console.log('  Traffic signal stops recorded:', r30.signalStops, '(30FPS) /', r144.signalStops, '(144FPS)');
        console.log('  Player safety brake & dynamic vehicle collision push verified.');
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
