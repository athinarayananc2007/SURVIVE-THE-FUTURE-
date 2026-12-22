import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BuildingInteriorDef } from '../data/BuildingRegistry';
import { getCityTextures } from './textures';
import { DoorInteractionComponent } from './DoorInteractionComponent';

function createInteriorBanner(text: string, sub: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 14, 128);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 42px Inter, Arial, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 34, 48);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 20px Inter, Arial, sans-serif';
    ctx.fillText(sub.toUpperCase(), 34, 90);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const ObjectPad: React.FC<{
  x: number;
  z: number;
  color: string;
  active: boolean;
}> = ({ x, z, color, active }) => {
  const ringRef = useRef<THREE.Mesh>(null);
  const gemRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ringRef.current) {
      const s = active ? 1.14 + Math.sin(t * 5) * 0.08 : 1;
      ringRef.current.scale.set(s, s, 1);
    }
    if (gemRef.current) {
      gemRef.current.position.y = (active ? 0.92 : 0.72) + Math.sin(t * 3 + x) * 0.08;
      gemRef.current.rotation.y = t * 1.4;
    }
  });

  return (
    <group position={[x, 0, z]}>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <ringGeometry args={[0.72, 0.86, 28]} />
        <meshBasicMaterial color={color} transparent opacity={active ? 0.9 : 0.42} />
      </mesh>
      <mesh ref={gemRef} position={[0, 0.72, 0]}>
        <octahedronGeometry args={[active ? 0.16 : 0.11, 0]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={active ? 0.9 : 0.3}
        />
      </mesh>
    </group>
  );
};

interface InteriorSceneManagerProps {
  interior: BuildingInteriorDef;
  activeTargetId: string | null;
}

export const InteriorSceneManager: React.FC<InteriorSceneManagerProps> = ({
  interior,
  activeTargetId,
}) => {
  const textures = useMemo(() => getCityTextures(), []);
  const bannerTex = useMemo(
    () => createInteriorBanner(interior.name, interior.category, interior.accent),
    [interior.name, interior.category, interior.accent]
  );
  const exitSignTex = useMemo(
    () => createInteriorBanner('EXIT', 'Press E to return outside', '#10B981'),
    []
  );

  const w = interior.halfW * 2;
  const d = interior.halfD * 2;
  const h = interior.wallH;

  return (
    <group>
      {/* Interior Ambient & Warm Ceiling Lighting */}
      <color attach="background" args={['#E5E7EB']} />
      <ambientLight intensity={0.78} color="#FFF8EC" />
      <hemisphereLight args={['#FFFFFF', '#B8B2A6', 0.85]} />
      <directionalLight
        castShadow
        position={[8, 12, 6]}
        intensity={1.15}
        color="#FFF5E1"
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[0, h - 0.5, 0]} intensity={1.2} distance={24} color="#FFF7E6" />

      {/* Floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial
          map={
            interior.buildingId === 'bldg_home' ||
            interior.buildingId === 'bldg_library' ||
            interior.buildingId === 'bldg_cafe'
              ? textures.wood.map
              : textures.concrete.map
          }
          bumpMap={textures.concrete.bumpMap}
          bumpScale={0.012}
          color={interior.floorColor}
          roughness={0.78}
        />
      </mesh>

      {/* Ceiling with light strips */}
      <mesh position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.92} />
      </mesh>
      {[-w * 0.25, w * 0.25].map((lx) => (
        <mesh key={lx} position={[lx, h - 0.05, 0]}>
          <boxGeometry args={[2.2, 0.06, d * 0.55]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#FFF8E8" emissiveIntensity={0.85} />
        </mesh>
      ))}

      {/* Four Enclosed Walls */}
      <mesh receiveShadow position={[0, h / 2, -interior.halfD]}>
        <boxGeometry args={[w, h, 0.25]} />
        <meshStandardMaterial map={textures.stucco.map} color={interior.wallColor} roughness={0.9} />
      </mesh>
      <mesh receiveShadow position={[0, h / 2, interior.halfD]}>
        <boxGeometry args={[w, h, 0.25]} />
        <meshStandardMaterial map={textures.stucco.map} color={interior.wallColor} roughness={0.9} />
      </mesh>
      <mesh receiveShadow position={[-interior.halfW, h / 2, 0]}>
        <boxGeometry args={[0.25, h, d]} />
        <meshStandardMaterial map={textures.stucco.map} color={interior.wallColor} roughness={0.9} />
      </mesh>
      <mesh receiveShadow position={[interior.halfW, h / 2, 0]}>
        <boxGeometry args={[0.25, h, d]} />
        <meshStandardMaterial map={textures.stucco.map} color={interior.wallColor} roughness={0.9} />
      </mesh>

      {/* Back wall welcome sign */}
      <mesh position={[0, h * 0.68, -interior.halfD + 0.16]}>
        <planeGeometry args={[5.4, 1.35]} />
        <meshStandardMaterial map={bannerTex} roughness={0.5} />
      </mesh>

      {/* Framed Exit Door on south wall */}
      <group position={[interior.exitX, 0, interior.halfD - 0.14]} rotation={[0, Math.PI, 0]}>
        <mesh castShadow position={[0, 1.3, 0]}>
          <boxGeometry args={[2.2, 2.6, 0.16]} />
          <meshStandardMaterial color="#1E293B" roughness={0.45} metalness={0.4} />
        </mesh>
        <mesh position={[0, 1.25, 0.08]}>
          <boxGeometry args={[1.85, 2.35, 0.08]} />
          <meshStandardMaterial map={textures.wood.map} color="#6E4A2E" roughness={0.62} />
        </mesh>
        <mesh position={[0, 2.95, 0.05]}>
          <planeGeometry args={[2.2, 0.55]} />
          <meshStandardMaterial map={exitSignTex} />
        </mesh>
      </group>

      {/* Building-Specific Furniture & Props */}
      {interior.buildingId === 'bldg_home' && (
        <group>
          {/* Living room rug */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4.8, 0.015, 3.6]}>
            <planeGeometry args={[4.4, 3.4]} />
            <meshStandardMaterial color="#7C8BA1" roughness={0.95} />
          </mesh>
          {/* Sofa */}
          <mesh castShadow receiveShadow position={[-4.8, 0.45, 2.2]}>
            <boxGeometry args={[3.2, 0.65, 1.1]} />
            <meshStandardMaterial color="#475569" roughness={0.88} />
          </mesh>
          <mesh castShadow position={[-4.8, 0.85, 1.8]}>
            <boxGeometry args={[3.2, 0.65, 0.35]} />
            <meshStandardMaterial color="#3B4758" roughness={0.88} />
          </mesh>
          {/* TV Console */}
          <mesh castShadow position={[-4.8, 0.42, 5.8]}>
            <boxGeometry args={[2.4, 0.65, 0.6]} />
            <meshStandardMaterial map={textures.wood.map} color="#5C4028" roughness={0.75} />
          </mesh>
          <mesh position={[-4.8, 1.15, 5.85]}>
            <boxGeometry args={[1.8, 0.95, 0.08]} />
            <meshStandardMaterial color="#0F172A" roughness={0.25} metalness={0.5} />
          </mesh>
          {/* Bed */}
          <mesh castShadow receiveShadow position={[-5.4, 0.35, -4.4]}>
            <boxGeometry args={[2.7, 0.55, 3.1]} />
            <meshStandardMaterial map={textures.wood.map} color="#6E4E34" roughness={0.78} />
          </mesh>
          <mesh castShadow position={[-5.4, 0.68, -4.4]}>
            <boxGeometry args={[2.45, 0.25, 2.85]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.9} />
          </mesh>
          <mesh castShadow position={[-5.4, 0.8, -3.9]}>
            <boxGeometry args={[2.4, 0.16, 1.75]} />
            <meshStandardMaterial color="#3B82F6" roughness={0.92} />
          </mesh>
          {/* Kitchen counter */}
          <mesh castShadow receiveShadow position={[5.5, 0.55, -5.6]}>
            <boxGeometry args={[5.2, 1.0, 1.2]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.45} />
          </mesh>
          <mesh castShadow position={[5.5, 1.08, -5.6]}>
            <boxGeometry args={[5.3, 0.1, 1.3]} />
            <meshStandardMaterial color="#334155" roughness={0.32} metalness={0.3} />
          </mesh>
          {/* Computer desk & monitor */}
          <mesh castShadow receiveShadow position={[5.8, 0.45, 2.6]}>
            <boxGeometry args={[2.4, 0.82, 1.1]} />
            <meshStandardMaterial map={textures.wood.map} color="#8C6239" roughness={0.7} />
          </mesh>
          <mesh castShadow position={[5.8, 1.22, 2.9]}>
            <boxGeometry args={[1.1, 0.65, 0.08]} />
            <meshStandardMaterial color="#1E293B" emissive="#38BDF8" emissiveIntensity={0.28} />
          </mesh>
        </group>
      )}

      {interior.buildingId === 'bldg_college' && (
        <group>
          {/* Chalkboard */}
          <mesh position={[-6.2, 2.2, -interior.halfD + 0.16]}>
            <boxGeometry args={[5.8, 2.0, 0.08]} />
            <meshStandardMaterial color="#1E4032" roughness={0.85} />
          </mesh>
          {/* Podium */}
          <mesh castShadow position={[-6.2, 0.58, -7.2]}>
            <boxGeometry args={[2.4, 1.08, 0.9]} />
            <meshStandardMaterial map={textures.wood.map} color="#785233" roughness={0.72} />
          </mesh>
          {/* Classroom desks */}
          {[-2.8, 1.2].map((dz) => (
            <mesh key={dz} castShadow receiveShadow position={[-6.2, 0.44, dz]}>
              <boxGeometry args={[4.8, 0.8, 1.0]} />
              <meshStandardMaterial map={textures.wood.map} color="#9C734B" roughness={0.75} />
            </mesh>
          ))}
          {/* Library bookshelves */}
          <mesh castShadow position={[9.8, 1.4, -4.2]}>
            <boxGeometry args={[1.1, 2.8, 6.2]} />
            <meshStandardMaterial map={textures.wood.map} color="#6E4A2E" roughness={0.8} />
          </mesh>
          {/* Computer lab bench */}
          <mesh castShadow receiveShadow position={[5.4, 0.45, 2.8]}>
            <boxGeometry args={[5.0, 0.82, 1.2]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.5} />
          </mesh>
          {[3.8, 5.4, 7.0].map((mx) => (
            <mesh key={mx} castShadow position={[mx, 1.18, 2.85]}>
              <boxGeometry args={[0.85, 0.55, 0.07]} />
              <meshStandardMaterial color="#0F172A" emissive="#6366F1" emissiveIntensity={0.35} />
            </mesh>
          ))}
        </group>
      )}

      {interior.buildingId === 'bldg_training' && (
        <group>
          {/* Dual Workstation Rows */}
          {[-2.4, 2.2].map((wz) => (
            <group key={wz}>
              <mesh castShadow receiveShadow position={[-5.8, 0.45, wz]}>
                <boxGeometry args={[4.6, 0.82, 1.2]} />
                <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.3} />
              </mesh>
              {[-7.2, -5.8, -4.4].map((mx) => (
                <mesh key={mx} castShadow position={[mx, 1.18, wz]}>
                  <boxGeometry args={[0.92, 0.58, 0.07]} />
                  <meshStandardMaterial color="#0F172A" emissive="#7C6BF2" emissiveIntensity={0.4} />
                </mesh>
              ))}
            </group>
          ))}
          {/* Technology Demo Pedestal */}
          <mesh castShadow position={[5.6, 0.55, -4.4]}>
            <cylinderGeometry args={[1.1, 1.25, 1.1, 24]} />
            <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[5.6, 1.85, -4.4]}>
            <torusGeometry args={[0.62, 0.06, 12, 32]} />
            <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={0.85} />
          </mesh>
          {/* Training Table */}
          <mesh castShadow receiveShadow position={[5.6, 0.42, 2.4]}>
            <boxGeometry args={[4.4, 0.78, 1.5]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.55} />
          </mesh>
        </group>
      )}

      {interior.buildingId === 'bldg_office' && (
        <group>
          {/* Reception Desk */}
          <mesh castShadow receiveShadow position={[0, 0.55, 3.4]}>
            <boxGeometry args={[4.6, 1.05, 1.2]} />
            <meshStandardMaterial color="#1E293B" roughness={0.4} metalness={0.3} />
          </mesh>
          {/* Workspace Desks */}
          <mesh castShadow receiveShadow position={[-6.4, 0.45, -2.6]}>
            <boxGeometry args={[4.2, 0.82, 1.3]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.55} />
          </mesh>
          {[-7.6, -6.4, -5.2].map((mx) => (
            <mesh key={mx} castShadow position={[mx, 1.15, -2.6]}>
              <boxGeometry args={[0.8, 0.5, 0.06]} />
              <meshStandardMaterial color="#0F172A" emissive="#4F8EF7" emissiveIntensity={0.32} />
            </mesh>
          ))}
          {/* Meeting Room Table */}
          <mesh castShadow receiveShadow position={[6.0, 0.44, -3.2]}>
            <boxGeometry args={[4.6, 0.82, 2.1]} />
            <meshStandardMaterial map={textures.wood.map} color="#5B402A" roughness={0.62} />
          </mesh>
          {/* Interview Table */}
          <mesh castShadow receiveShadow position={[-5.8, 0.44, -6.8]}>
            <boxGeometry args={[2.5, 0.82, 1.2]} />
            <meshStandardMaterial map={textures.wood.map} color="#7C5638" roughness={0.66} />
          </mesh>
        </group>
      )}

      {interior.buildingId === 'bldg_shop' && (
        <group>
          {/* Checkout Counter */}
          <mesh castShadow receiveShadow position={[0, 0.55, -4.8]}>
            <boxGeometry args={[5.6, 1.05, 1.2]} />
            <meshStandardMaterial color="#B45309" roughness={0.55} />
          </mesh>
          <mesh position={[0, 1.28, -4.8]}>
            <boxGeometry args={[0.9, 0.42, 0.5]} />
            <meshStandardMaterial color="#1E293B" emissive="#FBBF24" emissiveIntensity={0.35} />
          </mesh>
          {/* Product Shelves */}
          <mesh castShadow receiveShadow position={[-5.2, 1.05, -0.6]}>
            <boxGeometry args={[1.1, 2.1, 4.8]} />
            <meshStandardMaterial color="#64748B" roughness={0.65} />
          </mesh>
          <mesh castShadow receiveShadow position={[5.2, 1.05, -0.6]}>
            <boxGeometry args={[1.1, 2.1, 4.8]} />
            <meshStandardMaterial color="#64748B" roughness={0.65} />
          </mesh>
          <mesh castShadow receiveShadow position={[-2.2, 0.65, 0.6]}>
            <boxGeometry args={[1.3, 1.3, 2.1]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
          </mesh>
        </group>
      )}

      {interior.buildingId === 'bldg_library' && (
        <group>
          <mesh castShadow position={[-6.2, 1.4, -3.8]}>
            <boxGeometry args={[1.1, 2.8, 5.4]} />
            <meshStandardMaterial map={textures.wood.map} color="#6E4A2E" roughness={0.82} />
          </mesh>
          <mesh castShadow position={[6.2, 1.4, -3.8]}>
            <boxGeometry args={[1.1, 2.8, 5.4]} />
            <meshStandardMaterial map={textures.wood.map} color="#6E4A2E" roughness={0.82} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.44, -1.8]}>
            <boxGeometry args={[4.6, 0.82, 1.7]} />
            <meshStandardMaterial map={textures.wood.map} color="#9C734B" roughness={0.7} />
          </mesh>
        </group>
      )}

      {interior.buildingId === 'bldg_school' && (
        <group>
          <mesh position={[0, 2.2, -interior.halfD + 0.16]}>
            <boxGeometry args={[6.4, 2.1, 0.08]} />
            <meshStandardMaterial color="#1E4032" roughness={0.85} />
          </mesh>
          <mesh castShadow position={[0, 0.46, -5.6]}>
            <boxGeometry args={[2.6, 0.88, 1.0]} />
            <meshStandardMaterial map={textures.wood.map} color="#785233" roughness={0.7} />
          </mesh>
          <mesh castShadow receiveShadow position={[-3.4, 0.42, -1.8]}>
            <boxGeometry args={[3.6, 0.78, 1.0]} />
            <meshStandardMaterial map={textures.wood.map} color="#9C734B" roughness={0.75} />
          </mesh>
          <mesh castShadow receiveShadow position={[3.4, 0.42, -1.8]}>
            <boxGeometry args={[3.6, 0.78, 1.0]} />
            <meshStandardMaterial map={textures.wood.map} color="#9C734B" roughness={0.75} />
          </mesh>
        </group>
      )}

      {interior.buildingId === 'bldg_cafe' && (
        <group>
          <mesh castShadow receiveShadow position={[0, 0.56, -4.2]}>
            <boxGeometry args={[5.2, 1.08, 1.1]} />
            <meshStandardMaterial map={textures.wood.map} color="#6E4A2E" roughness={0.68} />
          </mesh>
          <mesh castShadow position={[-4.2, 0.42, 0.4]}>
            <boxGeometry args={[1.3, 0.78, 1.3]} />
            <meshStandardMaterial map={textures.wood.map} color="#A47551" roughness={0.72} />
          </mesh>
          <mesh castShadow position={[4.2, 0.42, 0.4]}>
            <boxGeometry args={[1.3, 0.78, 1.3]} />
            <meshStandardMaterial map={textures.wood.map} color="#A47551" roughness={0.72} />
          </mesh>
        </group>
      )}

      {/* Interior Exit Door Marker */}
      <DoorInteractionComponent
        x={interior.exitX}
        z={interior.exitZ}
        color="#10B981"
        active={activeTargetId === `exit:${interior.buildingId}`}
        isExit
      />

      {/* Interactive Interior Object Markers */}
      {interior.objects.map((obj) => (
        <ObjectPad
          key={obj.id}
          x={obj.x}
          z={obj.z}
          color={obj.color}
          active={activeTargetId === `station:${obj.id}`}
        />
      ))}
    </group>
  );
};
