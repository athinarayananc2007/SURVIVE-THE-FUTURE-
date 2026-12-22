import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BENCH_DEFS,
  BUILDINGS,
  BuildingDef,
  PARKED_CARS,
  ROAD_CORRIDORS,
} from '../data/worldLayout';
import { getCityTextures } from './textures';
import {
  InstancedPlanters,
  InstancedRoadMarkings,
  InstancedStreetLamps,
  InstancedTrees,
  ParkBench,
  RealisticCar,
} from './CityProps';
import { BuildingEntryComponent } from './BuildingEntryComponent';

function createSignTexture(title: string, subtitle: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#F5F6F8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 18, canvas.height);

    ctx.strokeStyle = '#CBD2D9';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

    ctx.fillStyle = '#1E293B';
    ctx.font = 'bold 54px Inter, Arial, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 42, 58);

    ctx.fillStyle = '#52606D';
    ctx.font = '600 22px Inter, Arial, sans-serif';
    ctx.fillText(subtitle.toUpperCase(), 44, 102);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 2;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const DetailedBuilding: React.FC<{ b: BuildingDef }> = ({ b }) => {
  const textures = useMemo(() => getCityTextures(), []);
  const signTex = useMemo(
    () => createSignTexture(b.signText, b.subText, b.accent),
    [b.signText, b.subText, b.accent]
  );

  const doorTransform = useMemo(() => {
    switch (b.doorSide) {
      case 'south':
        return { pos: [0, 0, b.d / 2] as [number, number, number], rotY: 0 };
      case 'north':
        return { pos: [0, 0, -b.d / 2] as [number, number, number], rotY: Math.PI };
      case 'east':
        return { pos: [b.w / 2, 0, 0] as [number, number, number], rotY: Math.PI / 2 };
      case 'west':
        return { pos: [-b.w / 2, 0, 0] as [number, number, number], rotY: -Math.PI / 2 };
    }
  }, [b.doorSide, b.d, b.w]);

  const signTransform = useMemo(() => {
    const y = b.type === 'home' ? 4.35 : Math.min(b.h - 1.4, b.type === 'office' ? 5.6 : b.h * 0.78);
    switch (b.doorSide) {
      case 'south':
        return { pos: [0, y, b.d / 2 + 0.14] as [number, number, number], rotY: 0 };
      case 'north':
        return { pos: [0, y, -b.d / 2 - 0.14] as [number, number, number], rotY: Math.PI };
      case 'east':
        return { pos: [b.w / 2 + 0.14, y, 0] as [number, number, number], rotY: Math.PI / 2 };
      case 'west':
        return { pos: [-b.w / 2 - 0.14, y, 0] as [number, number, number], rotY: -Math.PI / 2 };
    }
  }, [b.doorSide, b.d, b.w, b.h, b.type]);

  const wallSet =
    b.type === 'home' || b.type === 'school' ? textures.brick : textures.stucco;

  const wallTint =
    b.type === 'home'
      ? '#C69D88'
      : b.type === 'school'
        ? '#D9C3B4'
        : b.type === 'library'
          ? '#ECE8DF'
          : b.type === 'college'
            ? '#E5E7EB'
            : b.type === 'training'
              ? '#CFD6DE'
              : b.type === 'office'
                ? '#BCC6D1'
                : b.type === 'cafe'
                  ? '#EFEAE2'
                  : '#E2DDD4';

  const isTower = b.type === 'office';
  const isModernGlass = b.type === 'office' || b.type === 'training' || b.type === 'college';

  const floorHeights = useMemo(() => {
    const arr: number[] = [];
    const usableTop = b.h - 0.9;
    const step = Math.max(2.6, usableTop / b.floors);
    for (let y = 3.2; y < usableTop; y += step) {
      arr.push(y);
    }
    return arr;
  }, [b.floors, b.h]);

  return (
    <group position={[b.x, 0, b.z]}>
      {/* Raised Concrete Foundation */}
      <mesh receiveShadow position={[0, 0.14, 0]}>
        <boxGeometry args={[b.w + 0.8, 0.28, b.d + 0.8]} />
        <meshStandardMaterial
          map={textures.concrete.map}
          bumpMap={textures.concrete.bumpMap}
          bumpScale={0.015}
          color="#C9C7C1"
          roughness={0.9}
        />
      </mesh>

      {/* Main Architectural Volume */}
      <mesh receiveShadow castShadow position={[0, b.h / 2 + 0.28, 0]}>
        <boxGeometry args={[b.w, b.h, b.d]} />
        <meshStandardMaterial
          map={wallSet.map}
          bumpMap={wallSet.bumpMap}
          bumpScale={0.022}
          color={wallTint}
          roughness={0.86}
        />
      </mesh>

      {/* Optimized Reflective Glass Curtain-Wall Facades */}
      {isModernGlass && (
        <>
          <mesh position={[0, b.h / 2 + 1.1, b.d / 2 + 0.03]}>
            <planeGeometry args={[b.w * 0.9, b.h - 2.2]} />
            <meshStandardMaterial
              map={textures.glassFacade.map}
              roughness={0.12}
              metalness={0.78}
              envMapIntensity={1.35}
            />
          </mesh>
          <mesh position={[0, b.h / 2 + 1.1, -b.d / 2 - 0.03]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[b.w * 0.9, b.h - 2.2]} />
            <meshStandardMaterial
              map={textures.glassFacade.map}
              roughness={0.12}
              metalness={0.78}
              envMapIntensity={1.35}
            />
          </mesh>
          <mesh position={[b.w / 2 + 0.03, b.h / 2 + 1.1, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[b.d * 0.86, b.h - 2.2]} />
            <meshStandardMaterial
              map={textures.glassFacade.map}
              roughness={0.12}
              metalness={0.78}
              envMapIntensity={1.35}
            />
          </mesh>
          <mesh position={[-b.w / 2 - 0.03, b.h / 2 + 1.1, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[b.d * 0.86, b.h - 2.2]} />
            <meshStandardMaterial
              map={textures.glassFacade.map}
              roughness={0.12}
              metalness={0.78}
              envMapIntensity={1.35}
            />
          </mesh>

          {floorHeights.map((fy, i) => (
            <mesh key={`slab-${i}`} position={[0, fy, 0]}>
              <boxGeometry args={[b.w + 0.22, 0.24, b.d + 0.22]} />
              <meshStandardMaterial color="#D6D5D0" roughness={0.78} />
            </mesh>
          ))}
        </>
      )}

      {/* Traditional Framed Windows */}
      {!isModernGlass && (
        <>
          {[-b.w * 0.32, 0, b.w * 0.32].map((wx, wi) => (
            <React.Fragment key={`wincol-${wi}`}>
              {b.floors >= 2 && (
                <group position={[wx, Math.min(b.h - 1.5, 4.9), b.d / 2 + 0.05]}>
                  <mesh>
                    <boxGeometry args={[1.65, 1.55, 0.1]} />
                    <meshStandardMaterial color="#F3F4F6" roughness={0.6} />
                  </mesh>
                  <mesh position={[0, 0, 0.055]}>
                    <planeGeometry args={[1.38, 1.28]} />
                    <meshStandardMaterial color="#4A6B82" roughness={0.1} metalness={0.75} envMapIntensity={1.3} />
                  </mesh>
                </group>
              )}
              {wi !== 1 && (
                <group position={[wx, 2.05, b.d / 2 + 0.05]}>
                  <mesh>
                    <boxGeometry args={[1.75, 1.75, 0.1]} />
                    <meshStandardMaterial color="#F3F4F6" roughness={0.6} />
                  </mesh>
                  <mesh position={[0, 0, 0.055]}>
                    <planeGeometry args={[1.48, 1.48]} />
                    <meshStandardMaterial color="#436175" roughness={0.1} metalness={0.7} envMapIntensity={1.25} />
                  </mesh>
                </group>
              )}
              <group position={[wx, Math.min(b.h - 1.5, 4.5), -b.d / 2 - 0.05]} rotation={[0, Math.PI, 0]}>
                <mesh>
                  <boxGeometry args={[1.65, 1.5, 0.1]} />
                  <meshStandardMaterial color="#E5E7EB" roughness={0.6} />
                </mesh>
                <mesh position={[0, 0, 0.055]}>
                  <planeGeometry args={[1.38, 1.22]} />
                  <meshStandardMaterial color="#4A6B82" roughness={0.1} metalness={0.75} envMapIntensity={1.3} />
                </mesh>
              </group>
            </React.Fragment>
          ))}
        </>
      )}

      {/* Pitched Architectural Roof + Balcony for Player Home */}
      {b.type === 'home' ? (
        <group position={[0, b.h + 0.28, 0]}>
          <mesh castShadow receiveShadow position={[0, 0.08, 0]}>
            <boxGeometry args={[b.w + 1.0, 0.24, b.d + 1.0]} />
            <meshStandardMaterial color="#E8E4DC" roughness={0.78} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 1.35, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[Math.max(b.w, b.d) * 0.72, 2.55, 4]} />
            <meshStandardMaterial
              map={textures.roof.map}
              bumpMap={textures.roof.bumpMap}
              bumpScale={0.035}
              color="#52463E"
              roughness={0.86}
            />
          </mesh>
          <mesh castShadow position={[3.2, 1.75, -1.5]}>
            <boxGeometry args={[0.9, 1.8, 0.9]} />
            <meshStandardMaterial map={textures.brick.map} color="#A5725C" roughness={0.9} />
          </mesh>
          <group position={[0, -2.95, b.d / 2 + 0.75]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[4.4, 0.18, 1.4]} />
              <meshStandardMaterial color="#DCD9D2" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.55, 0.66]}>
              <boxGeometry args={[4.3, 0.9, 0.06]} />
              <meshStandardMaterial color="#9EC5E0" transparent opacity={0.45} roughness={0.1} metalness={0.25} />
            </mesh>
            <mesh position={[0, 1.02, 0.66]}>
              <boxGeometry args={[4.4, 0.07, 0.1]} />
              <meshStandardMaterial color="#333B46" metalness={0.7} roughness={0.35} />
            </mesh>
          </group>
        </group>
      ) : (
        <>
          <mesh castShadow receiveShadow position={[0, b.h + 0.45, 0]}>
            <boxGeometry args={[b.w + 0.55, 0.42, b.d + 0.55]} />
            <meshStandardMaterial
              map={textures.roof.map}
              bumpMap={textures.roof.bumpMap}
              bumpScale={0.02}
              color="#686E76"
              roughness={0.82}
            />
          </mesh>
          <mesh position={[b.w * 0.16, b.h + 1.25, -b.d * 0.12]}>
            <boxGeometry args={[b.w * 0.34, 1.35, b.d * 0.38]} />
            <meshStandardMaterial color="#9CA3AF" roughness={0.72} metalness={0.25} />
          </mesh>
          {isTower && (
            <group position={[0, b.h + 0.65, 0]}>
              <mesh castShadow position={[0, 1.15, 0]}>
                <boxGeometry args={[b.w * 0.66, 2.3, b.d * 0.66]} />
                <meshStandardMaterial map={textures.glassFacade.map} roughness={0.12} metalness={0.8} envMapIntensity={1.3} />
              </mesh>
              <mesh position={[0, 3.8, 0]}>
                <cylinderGeometry args={[0.07, 0.14, 3.4, 8]} />
                <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.25} />
              </mesh>
            </group>
          )}
        </>
      )}

      {/* Timber cladding accent for Library & Café */}
      {(b.type === 'library' || b.type === 'cafe') && (
        <mesh receiveShadow position={[0, 1.85, b.d / 2 + 0.08]}>
          <boxGeometry args={[b.w * 0.94, 3.2, 0.12]} />
          <meshStandardMaterial
            map={textures.wood.map}
            bumpMap={textures.wood.bumpMap}
            bumpScale={0.02}
            color={b.type === 'cafe' ? '#A47551' : '#B58963'}
            roughness={0.76}
          />
        </mesh>
      )}

      {/* Entrance Canopy, Framed Doors & Steps */}
      <group position={doorTransform.pos} rotation={[0, doorTransform.rotY, 0]}>
        <mesh receiveShadow position={[0, 0.14, 0.9]}>
          <boxGeometry args={[4.6, 0.28, 1.8]} />
          <meshStandardMaterial map={textures.concrete.map} color="#D0CEC8" roughness={0.88} />
        </mesh>
        <mesh position={[0, 1.55, 0.06]}>
          <boxGeometry args={[3.2, 2.65, 0.16]} />
          <meshStandardMaterial color="#2D333B" metalness={0.55} roughness={0.38} />
        </mesh>
        {b.type === 'home' ? (
          <mesh position={[0, 1.48, 0.12]}>
            <boxGeometry args={[1.45, 2.4, 0.08]} />
            <meshStandardMaterial map={textures.wood.map} color="#784F30" roughness={0.62} />
          </mesh>
        ) : (
          <mesh position={[0, 1.48, 0.12]}>
            <boxGeometry args={[2.7, 2.4, 0.06]} />
            <meshStandardMaterial color="#2A4458" roughness={0.1} metalness={0.8} envMapIntensity={1.3} />
          </mesh>
        )}
        <mesh castShadow receiveShadow position={[0, 3.05, 1.05]}>
          <boxGeometry args={[4.8, 0.22, 2.1]} />
          <meshStandardMaterial
            color={b.type === 'cafe' ? '#365B4C' : b.type === 'shop' ? '#B45309' : '#3C444F'}
            roughness={0.55}
            metalness={0.3}
          />
        </mesh>
        {[-1.95, 1.95].map((cx) => (
          <mesh key={cx} position={[cx, 1.55, 1.92]}>
            <cylinderGeometry args={[0.09, 0.1, 2.8, 8]} />
            <meshStandardMaterial color="#D1D5DB" metalness={0.5} roughness={0.45} />
          </mesh>
        ))}
      </group>

      {/* Architectural Facade Sign */}
      <mesh position={signTransform.pos} rotation={[0, signTransform.rotY, 0]}>
        <planeGeometry args={[5.2, 1.46]} />
        <meshStandardMaterial map={signTex} roughness={0.5} metalness={0.05} />
      </mesh>
    </group>
  );
};

const StationMarker: React.FC<{
  x: number;
  z: number;
  color: string;
  active: boolean;
}> = ({ x, z, color, active }) => {
  const ringRef = useRef<THREE.Mesh>(null);
  const pinRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ringRef.current) {
      const s = active ? 1.12 + Math.sin(t * 5) * 0.08 : 1;
      ringRef.current.scale.set(s, s, 1);
    }
    if (pinRef.current) {
      pinRef.current.position.y = (active ? 0.95 : 0.72) + Math.sin(t * 3 + x) * 0.08;
      pinRef.current.rotation.y = t * 1.4;
    }
  });

  return (
    <group position={[x, 0, z]}>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 0]}>
        <ringGeometry args={[0.92, 1.06, 24]} />
        <meshBasicMaterial color={color} transparent opacity={active ? 0.9 : 0.36} />
      </mesh>
      <mesh ref={pinRef} position={[0, 0.72, 0]}>
        <octahedronGeometry args={[active ? 0.19 : 0.12, 0]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={active ? 0.75 : 0.25}
          roughness={0.25}
          metalness={0.35}
        />
      </mesh>
    </group>
  );
};

interface CityWorldProps {
  activeBuildingId: string | null;
  activeStationId: string | null;
}

export const CityWorld: React.FC<CityWorldProps> = ({ activeBuildingId, activeStationId }) => {
  const textures = useMemo(() => getCityTextures(), []);

  return (
    <group>
      {/* Natural Park Grass Terrain */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[170, 170]} />
        <meshStandardMaterial
          map={textures.grass.map}
          bumpMap={textures.grass.bumpMap}
          bumpScale={0.04}
          roughness={0.94}
        />
      </mesh>

      {/* Raised Concrete Sidewalks surrounding the Connected Road Grid */}
      {ROAD_CORRIDORS.map((r) => {
        const len = r.max - r.min + r.width + 2.6;
        const mid = (r.min + r.max) / 2;
        return (
          <mesh
            key={`sw_${r.id}`}
            receiveShadow
            position={r.axis === 'z' ? [r.center, 0.015, mid] : [mid, 0.015, r.center]}
          >
            <boxGeometry
              args={
                r.axis === 'z'
                  ? [r.width + 2.6, 0.03, len]
                  : [len, 0.03, r.width + 2.6]
              }
            />
            <meshStandardMaterial
              map={textures.concrete.map}
              bumpMap={textures.concrete.bumpMap}
              bumpScale={0.015}
              roughness={0.9}
            />
          </mesh>
        );
      })}

      {/* Pedestrian Promenade around Plaza & South Buildings */}
      <mesh receiveShadow position={[0, 0.018, 12.6]}>
        <boxGeometry args={[62, 0.036, 4.6]} />
        <meshStandardMaterial
          map={textures.concrete.map}
          bumpMap={textures.concrete.bumpMap}
          bumpScale={0.015}
          roughness={0.88}
        />
      </mesh>
      <mesh receiveShadow position={[0, 0.018, 0]}>
        <boxGeometry args={[48, 0.036, 4.6]} />
        <meshStandardMaterial
          map={textures.concrete.map}
          bumpMap={textures.concrete.bumpMap}
          bumpScale={0.015}
          roughness={0.88}
        />
      </mesh>

      {/* Asphalt Roads strictly matching ROAD_CORRIDORS */}
      {ROAD_CORRIDORS.map((r) => {
        const len = r.max - r.min + r.width;
        const mid = (r.min + r.max) / 2;
        return (
          <mesh
            key={`asph_${r.id}`}
            receiveShadow
            rotation={[-Math.PI / 2, 0, 0]}
            position={r.axis === 'z' ? [r.center, 0.036, mid] : [mid, 0.038, r.center]}
          >
            <planeGeometry args={r.axis === 'z' ? [r.width, len] : [len, r.width]} />
            <meshStandardMaterial
              map={textures.asphalt.map}
              bumpMap={textures.asphalt.bumpMap}
              bumpScale={0.02}
              roughness={0.86}
            />
          </mesh>
        );
      })}

      {/* Instanced Yellow Center Markings (1 draw call) */}
      <InstancedRoadMarkings />

      {/* Central Sunlit Community Plaza */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]}>
        <circleGeometry args={[8.4, 36]} />
        <meshStandardMaterial
          map={textures.concrete.map}
          bumpMap={textures.concrete.bumpMap}
          bumpScale={0.015}
          color="#D8D4CC"
          roughness={0.85}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.048, 0]}>
        <ringGeometry args={[8.1, 8.45, 36]} />
        <meshStandardMaterial color="#969288" roughness={0.85} />
      </mesh>

      {/* Realistic Stone Fountain */}
      <group position={[0, 0, 0]}>
        <mesh receiveShadow castShadow position={[0, 0.34, 0]}>
          <cylinderGeometry args={[2.5, 2.7, 0.68, 24]} />
          <meshStandardMaterial map={textures.concrete.map} color="#D4D1C9" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.69, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.42, 0.14, 8, 24]} />
          <meshStandardMaterial color="#E2DFD7" roughness={0.74} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.62, 0]}>
          <circleGeometry args={[2.28, 24]} />
          <meshStandardMaterial color="#3898B8" roughness={0.08} metalness={0.45} envMapIntensity={1.4} />
        </mesh>
        <mesh castShadow position={[0, 1.05, 0]}>
          <cylinderGeometry args={[0.38, 0.56, 1.1, 12]} />
          <meshStandardMaterial color="#D4D1C9" roughness={0.78} />
        </mesh>
        <mesh position={[0, 1.55, 0]}>
          <cylinderGeometry args={[0.88, 0.4, 0.24, 16]} />
          <meshStandardMaterial color="#E2DFD7" roughness={0.76} />
        </mesh>
      </group>

      {/* Park Benches */}
      {BENCH_DEFS.map((b) => (
        <ParkBench key={b.id} x={b.x} z={b.z} rotationY={b.rotationY} />
      ))}

      {/* Instanced Planter Boxes (2 draw calls) */}
      <InstancedPlanters />

      {/* Parked Realistic Cars in Curb Bays */}
      {PARKED_CARS.map((c) => (
        <RealisticCar key={c.id} position={[c.x, 0, c.z]} rotationY={c.rotationY} color={c.color} />
      ))}

      {/* Low Perimeter Curb Wall */}
      <mesh receiveShadow position={[0, 0.35, -47.2]}>
        <boxGeometry args={[96, 0.7, 0.9]} />
        <meshStandardMaterial color="#B5B3AC" roughness={0.86} />
      </mesh>
      <mesh receiveShadow position={[0, 0.35, 47.2]}>
        <boxGeometry args={[96, 0.7, 0.9]} />
        <meshStandardMaterial color="#B5B3AC" roughness={0.86} />
      </mesh>
      <mesh receiveShadow position={[-47.2, 0.35, 0]}>
        <boxGeometry args={[0.9, 0.7, 96]} />
        <meshStandardMaterial color="#B5B3AC" roughness={0.86} />
      </mesh>
      <mesh receiveShadow position={[47.2, 0.35, 0]}>
        <boxGeometry args={[0.9, 0.7, 96]} />
        <meshStandardMaterial color="#B5B3AC" roughness={0.86} />
      </mesh>

      {/* All 8 Realistic Modern Buildings */}
      {BUILDINGS.map((b) => (
        <DetailedBuilding key={b.id} b={b} />
      ))}

      {/* Building Entry Door Triggers */}
      <BuildingEntryComponent activeBuildingId={activeBuildingId} />

      {/* Central Plaza Reflection Marker */}
      <StationMarker
        x={0}
        z={4.8}
        color="#4F8EF7"
        active={activeStationId === 'st_plaza_bench'}
      />

      {/* Instanced Trees & Street Lamps */}
      <InstancedTrees />
      <InstancedStreetLamps />

      {/* Distant Glass Skyline (no shadow casting for LOD performance) */}
      {[
        [-58, -58, 14, 34, 12],
        [-34, -66, 13, 46, 11],
        [-8, -68, 17, 28, 12],
        [22, -66, 14, 52, 12],
        [52, -60, 16, 36, 14],
        [-64, 18, 12, 32, 15],
        [64, 16, 13, 42, 15],
        [-22, 66, 18, 38, 12],
        [18, 68, 16, 48, 12],
      ].map(([x, z, w, h, d], idx) => (
        <mesh key={idx} position={[x, h / 2, z]}>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#9AA9BA' : '#8596A8'}
            roughness={0.5}
            metalness={0.35}
          />
        </mesh>
      ))}
    </group>
  );
};
