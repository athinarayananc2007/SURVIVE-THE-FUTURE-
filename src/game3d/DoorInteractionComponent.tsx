import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface DoorInteractionComponentProps {
  x: number;
  z: number;
  color: string;
  active: boolean;
  isExit?: boolean;
}

export const DoorInteractionComponent: React.FC<DoorInteractionComponentProps> = ({
  x,
  z,
  color,
  active,
  isExit = false,
}) => {
  const ringRef = useRef<THREE.Mesh>(null);
  const arrowRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ringRef.current) {
      const s = active ? 1.16 + Math.sin(t * 5) * 0.09 : 1 + Math.sin(t * 2.4) * 0.03;
      ringRef.current.scale.set(s, s, 1);
    }
    if (arrowRef.current) {
      arrowRef.current.position.y = (active ? 1.05 : 0.78) + Math.sin(t * 3.4) * 0.1;
      arrowRef.current.rotation.y = t * 1.6;
    }
  });

  const tone = isExit ? '#10B981' : color;

  return (
    <group position={[x, 0, z]}>
      {/* Ground entry mat */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 0]}>
        <circleGeometry args={[1.15, 28]} />
        <meshBasicMaterial color={tone} transparent opacity={active ? 0.34 : 0.14} />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[1.0, 1.18, 32]} />
        <meshBasicMaterial color={tone} transparent opacity={active ? 0.95 : 0.55} />
      </mesh>
      {/* Floating chevron marker */}
      <mesh ref={arrowRef} position={[0, 0.78, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[active ? 0.22 : 0.15, 0.32, 4]} />
        <meshStandardMaterial
          color={tone}
          emissive={tone}
          emissiveIntensity={active ? 0.95 : 0.45}
          roughness={0.25}
          metalness={0.4}
        />
      </mesh>
    </group>
  );
};
