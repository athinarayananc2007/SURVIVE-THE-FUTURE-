import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ActiveWaypoint } from '../components/hud/NavigationManager';

interface WaypointSystemProps {
  waypoint: ActiveWaypoint | null;
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
}

export const WaypointSystem: React.FC<WaypointSystemProps> = ({
  waypoint,
  playerPosRef,
}) => {
  const ringRef = useRef<THREE.Mesh>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const distRef = useRef<HTMLSpanElement>(null);

  useFrame((state) => {
    if (!waypoint) return;
    const t = state.clock.elapsedTime;
    if (ringRef.current) {
      const s = 1 + Math.sin(t * 4) * 0.22;
      ringRef.current.scale.set(s, s, 1);
    }
    if (beamRef.current) {
      const mat = beamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.22 + Math.sin(t * 3) * 0.08;
    }
    if (distRef.current) {
      const d = Math.round(
        Math.hypot(waypoint.x - playerPosRef.current.x, waypoint.z - playerPosRef.current.z)
      );
      distRef.current.textContent = `${d}m`;
    }
  });

  if (!waypoint) return null;

  return (
    <group position={[waypoint.x, 0, waypoint.z]}>
      {/* Vertical soft light beacon visible across the city */}
      <mesh ref={beamRef} position={[0, 14, 0]}>
        <cylinderGeometry args={[0.18, 0.45, 28, 16, 1, true]} />
        <meshBasicMaterial
          color={waypoint.accent}
          transparent
          opacity={0.25}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Expanding ground target ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[1.25, 1.55, 32]} />
        <meshBasicMaterial color={waypoint.accent} transparent opacity={0.9} />
      </mesh>

      {/* Floating destination badge with live distance */}
      <Html position={[0, 4.2, 0]} center distanceFactor={28} zIndexRange={[10, 0]}>
        <div
          className="pointer-events-none flex items-center gap-1.5 whitespace-nowrap rounded-full border bg-slate-950/90 px-3 py-1 text-[11px] font-semibold text-white shadow-lg backdrop-blur-sm"
          style={{ borderColor: `${waypoint.accent}AA` }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: waypoint.accent }}
          />
          <span>{waypoint.label}</span>
          <span ref={distRef} className="num text-[10px] text-amber-300">
            0m
          </span>
        </div>
      </Html>
    </group>
  );
};
