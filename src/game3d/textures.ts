import * as THREE from 'three';

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 2;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

export interface CityTextures {
  asphalt: PBRTextureSet;
  concrete: PBRTextureSet;
  grass: PBRTextureSet;
  brick: PBRTextureSet;
  stucco: PBRTextureSet;
  wood: PBRTextureSet;
  glassFacade: PBRTextureSet;
  roof: PBRTextureSet;
  fabric: PBRTextureSet;
}

let cachedTextures: CityTextures | null = null;

function createNoisePair(
  size: number,
  seed: number,
  pixelFn: (x: number, y: number, r: number) => [number, number, number, number]
): { cMap: HTMLCanvasElement; cBump: HTMLCanvasElement } {
  const rng = mulberry32(seed);
  const cMap = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  cMap.width = cBump.width = size;
  cMap.height = cBump.height = size;
  const ctx = cMap.getContext('2d')!;
  const bCtx = cBump.getContext('2d')!;
  const imgMap = ctx.createImageData(size, size);
  const imgBump = bCtx.createImageData(size, size);
  const dMap = imgMap.data;
  const dBump = imgBump.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const [r, g, b, bv] = pixelFn(x, y, rng());
      dMap[idx] = r;
      dMap[idx + 1] = g;
      dMap[idx + 2] = b;
      dMap[idx + 3] = 255;
      dBump[idx] = bv;
      dBump[idx + 1] = bv;
      dBump[idx + 2] = bv;
      dBump[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgMap, 0, 0);
  bCtx.putImageData(imgBump, 0, 0);
  return { cMap, cBump };
}

function createAsphaltTextures(): PBRTextureSet {
  const size = 256;
  const { cMap, cBump } = createNoisePair(size, 101, (x, _y, n) => {
    const streak = Math.sin((x / size) * Math.PI * 4) * 5;
    const v = Math.max(36, Math.min(92, Math.round(58 + (n - 0.5) * 32 - streak)));
    const bv = Math.round(95 + n * 80);
    return [v, v + 2, v + 5, bv];
  });
  return {
    map: finalizeTexture(cMap, 4, 16, true),
    bumpMap: finalizeTexture(cBump, 4, 16, false),
  };
}

function createConcretePaverTextures(): PBRTextureSet {
  const size = 256;
  const step = size / 4;
  const { cMap, cBump } = createNoisePair(size, 202, (x, y, n) => {
    const tx = Math.floor(x / step);
    const ty = Math.floor(y / step);
    const isJoint = x % step < 2 || y % step < 2;
    if (isJoint) return [126, 124, 118, 45];
    const tileBias = ((tx * 7 + ty * 13) % 5) * 3 - 6;
    const base = 192 + tileBias + Math.round((n - 0.5) * 14);
    return [base, base - 2, base - 6, Math.round(165 + n * 40)];
  });
  return {
    map: finalizeTexture(cMap, 6, 6, true),
    bumpMap: finalizeTexture(cBump, 6, 6, false),
  };
}

function createGrassTextures(): PBRTextureSet {
  const size = 256;
  const { cMap, cBump } = createNoisePair(size, 303, (x, y, n) => {
    const patch = Math.sin(x * 0.045) * Math.cos(y * 0.045) * 16;
    const g = Math.max(72, Math.min(156, Math.round(115 + patch + (n - 0.5) * 34)));
    const r = Math.round(g * 0.64);
    const b = Math.round(g * 0.44);
    return [r, g, b, Math.round(85 + n * 125)];
  });
  return {
    map: finalizeTexture(cMap, 22, 22, true),
    bumpMap: finalizeTexture(cBump, 22, 22, false),
  };
}

function createBrickTextures(): PBRTextureSet {
  const size = 256;
  const rows = 12;
  const cols = 6;
  const rh = size / rows;
  const cw = size / cols;
  const { cMap, cBump } = createNoisePair(size, 404, (x, y, n) => {
    const r = Math.floor(y / rh);
    const offset = r % 2 === 0 ? 0 : cw / 2;
    const lx = (x + offset) % cw;
    const ly = y % rh;
    if (lx < 2 || ly < 2) return [200, 196, 186, 55];
    const c = Math.floor((x + offset) / cw);
    const brickVar = ((r * 11 + c * 17) % 7) * 4;
    const red = Math.round(146 + brickVar + (n - 0.5) * 14);
    const green = Math.round(84 + brickVar * 0.6 + (n - 0.5) * 10);
    const blue = Math.round(68 + brickVar * 0.4 + (n - 0.5) * 8);
    return [red, green, blue, Math.round(180 + n * 40)];
  });
  return {
    map: finalizeTexture(cMap, 3, 2, true),
    bumpMap: finalizeTexture(cBump, 3, 2, false),
  };
}

function createStuccoTextures(): PBRTextureSet {
  const size = 256;
  const step = size / 4;
  const { cMap, cBump } = createNoisePair(size, 505, (x, y, n) => {
    const seam = x % step < 1.5 || y % step < 1.5;
    if (seam) return [184, 180, 174, 80];
    const v = Math.round(226 + (n - 0.5) * 18);
    return [v, v - 2, v - 6, Math.round(140 + n * 55)];
  });
  return {
    map: finalizeTexture(cMap, 2, 2, true),
    bumpMap: finalizeTexture(cBump, 2, 2, false),
  };
}

function createWoodTextures(): PBRTextureSet {
  const size = 256;
  const plankH = size / 6;
  const { cMap, cBump } = createNoisePair(size, 606, (x, y, n) => {
    if (y % plankH < 2) return [52, 34, 18, 35];
    const wave = Math.sin(y * 0.16 + Math.sin(x * 0.04) * 2) * 11;
    const shade = Math.round(132 + wave + (n - 0.5) * 12);
    return [shade, Math.round(shade * 0.68), Math.round(shade * 0.42), Math.round(128 + wave * 2.5)];
  });
  return {
    map: finalizeTexture(cMap, 2, 2, true),
    bumpMap: finalizeTexture(cBump, 2, 2, false),
  };
}

function createGlassFacadeTextures(): PBRTextureSet {
  const size = 256;
  const rng = mulberry32(707);
  const cMap = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  cMap.width = cBump.width = size;
  cMap.height = cBump.height = size;
  const ctx = cMap.getContext('2d')!;
  const bCtx = cBump.getContext('2d')!;

  ctx.fillStyle = '#536D88';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#D8D8D8';
  bCtx.fillRect(0, 0, size, size);

  const cols = 4;
  const rows = 4;
  const cw = size / cols;
  const rh = size / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = c * cw;
      const py = r * rh;
      const grad = ctx.createLinearGradient(px, py, px, py + rh);
      const tint = rng();
      if (tint > 0.65) {
        grad.addColorStop(0, '#A2C6E2');
        grad.addColorStop(0.55, '#6C8EA9');
        grad.addColorStop(1, '#3D546B');
      } else {
        grad.addColorStop(0, '#8BB2D0');
        grad.addColorStop(0.55, '#597A94');
        grad.addColorStop(1, '#2D4154');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(px + 3, py + 4, cw - 6, rh - 8);
      ctx.fillStyle = 'rgba(22,32,46,0.42)';
      ctx.fillRect(px + 3, py + rh - 13, cw - 6, 9);
      ctx.strokeStyle = '#36414D';
      ctx.lineWidth = 4;
      ctx.strokeRect(px + 1, py + 1, cw - 2, rh - 2);
      bCtx.strokeStyle = '#202020';
      bCtx.lineWidth = 5;
      bCtx.strokeRect(px + 1, py + 1, cw - 2, rh - 2);
    }
  }

  return {
    map: finalizeTexture(cMap, 2, 2, true),
    bumpMap: finalizeTexture(cBump, 2, 2, false),
  };
}

function createRoofTextures(): PBRTextureSet {
  const size = 128;
  const { cMap, cBump } = createNoisePair(size, 808, (_x, _y, n) => {
    const v = Math.round(68 + n * 28);
    return [v, v + 2, v + 4, Math.round(90 + n * 85)];
  });
  return {
    map: finalizeTexture(cMap, 4, 4, true),
    bumpMap: finalizeTexture(cBump, 4, 4, false),
  };
}

function createFabricTextures(): PBRTextureSet {
  const size = 64;
  const { cMap, cBump } = createNoisePair(size, 909, (x, y) => {
    const checker = ((x >> 1) + (y >> 1)) % 2 === 0;
    const v = checker ? 236 : 204;
    const bv = checker ? 164 : 96;
    return [v, v, v, bv];
  });
  return {
    map: finalizeTexture(cMap, 3, 3, true),
    bumpMap: finalizeTexture(cBump, 3, 3, false),
  };
}

export function getCityTextures(): CityTextures {
  if (!cachedTextures) {
    cachedTextures = {
      asphalt: createAsphaltTextures(),
      concrete: createConcretePaverTextures(),
      grass: createGrassTextures(),
      brick: createBrickTextures(),
      stucco: createStuccoTextures(),
      wood: createWoodTextures(),
      glassFacade: createGlassFacadeTextures(),
      roof: createRoofTextures(),
      fabric: createFabricTextures(),
    };
  }
  return cachedTextures;
}

/**
 * Progressive async texture initializer so the loading screen updates smoothly
 * without freezing the browser tab on startup.
 */
export async function preloadCityTextures(
  onProgress?: (pct: number, label: string) => void
): Promise<CityTextures> {
  if (cachedTextures) {
    onProgress?.(100, 'Ready');
    return cachedTextures;
  }

  const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
  const partial: Partial<CityTextures> = {};
  const steps: { key: keyof CityTextures; label: string; fn: () => PBRTextureSet }[] = [
    { key: 'asphalt', label: 'Loading road surfaces...', fn: createAsphaltTextures },
    { key: 'concrete', label: 'Loading sidewalks & plazas...', fn: createConcretePaverTextures },
    { key: 'grass', label: 'Loading park terrain...', fn: createGrassTextures },
    { key: 'brick', label: 'Loading architectural masonry...', fn: createBrickTextures },
    { key: 'stucco', label: 'Loading building facades...', fn: createStuccoTextures },
    { key: 'wood', label: 'Loading timber & interiors...', fn: createWoodTextures },
    { key: 'glassFacade', label: 'Loading glass reflections...', fn: createGlassFacadeTextures },
    { key: 'roof', label: 'Loading roof shingles...', fn: createRoofTextures },
    { key: 'fabric', label: 'Loading character fabrics...', fn: createFabricTextures },
  ];

  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    onProgress?.(Math.round(((i + 0.5) / steps.length) * 100), s.label);
    await nextFrame();
    partial[s.key] = s.fn();
  }

  cachedTextures = partial as CityTextures;
  onProgress?.(100, 'City Ready');
  return cachedTextures;
}

export function disposeCityTextures(): void {
  if (!cachedTextures) return;
  for (const set of Object.values(cachedTextures) as PBRTextureSet[]) {
    set.map.dispose();
    set.bumpMap.dispose();
  }
  cachedTextures = null;
}
