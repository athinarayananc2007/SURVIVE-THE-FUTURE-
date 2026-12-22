import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { NPCDef } from '../data/worldLayout';
import { HumanCharacter } from './HumanCharacter';

interface NPCAppearance {
  skinColor: string;
  hairStyle: 'short' | 'parted' | 'long' | 'bun';
  outfit: 'jacket' | 'blazer' | 'casual';
}

const NPC_APPEARANCES: Record<string, NPCAppearance> = {
  npc_teacher: { skinColor: '#E5C2A3', hairStyle: 'bun', outfit: 'blazer' },
  npc_friend: { skinColor: '#E3BFA0', hairStyle: 'long', outfit: 'casual' },
  npc_mentor: { skinColor: '#CFA07E', hairStyle: 'parted', outfit: 'blazer' },
  npc_trainer: { skinColor: '#B88462', hairStyle: 'long', outfit: 'jacket' },
  npc_student: { skinColor: '#E1BD9C', hairStyle: 'short', outfit: 'casual' },
  npc_recruiter: { skinColor: '#C6926F', hairStyle: 'parted', outfit: 'blazer' },
  npc_manager: { skinColor: '#E8C5A8', hairStyle: 'bun', outfit: 'blazer' },
  npc_colleague: { skinColor: '#D4A886', hairStyle: 'parted', outfit: 'jacket' },
};

const UP_AXIS = new THREE.Vector3(0, 1, 0);

interface NPCActorProps {
  npc: NPCDef;
  isHighlighted: boolean;
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
}

export const NPCActor: React.FC<NPCActorProps> = ({ npc, isHighlighted, playerPosRef }) => {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const targetQuatRef = useRef(new THREE.Quaternion());
  const baseQuat = useMemo(
    () => new THREE.Quaternion().setFromAxisAngle(UP_AXIS, npc.rotationY),
    [npc.rotationY]
  );

  const appearance = NPC_APPEARANCES[npc.id] ?? {
    skinColor: '#D9B193',
    hairStyle: 'short',
    outfit: 'jacket',
  };

  useFrame((state, rawDelta) => {
    const dx = playerPosRef.current.x - npc.x;
    const dz = playerPosRef.current.z - npc.z;
    const distSq = dx * dx + dz * dz;

    // Performance LOD: skip per-frame slerp & ring updates for distant NPCs (> 16m)
    if (distSq > 256 && !isHighlighted) return;

    const dt = Math.min(rawDelta, 0.05);
    if (groupRef.current) {
      if (distSq < 42.25) {
        const targetYaw = Math.atan2(dx, dz);
        targetQuatRef.current.setFromAxisAngle(UP_AXIS, targetYaw);
        groupRef.current.quaternion.slerp(targetQuatRef.current, Math.min(1, dt * 6));
      } else {
        groupRef.current.quaternion.slerp(baseQuat, Math.min(1, dt * 3));
      }
    }

    if (ringRef.current) {
      const pulse = isHighlighted ? 1 + Math.sin(state.clock.elapsedTime * 5) * 0.08 : 1;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
  });

  return (
    <group position={[npc.x, 0, npc.z]}>
      <group ref={groupRef} rotation={[0, npc.rotationY, 0]}>
        <HumanCharacter
          shirtColor={npc.shirtColor}
          pantsColor={npc.pantsColor}
          hairColor={npc.hairColor}
          skinColor={appearance.skinColor}
          hairStyle={appearance.hairStyle}
          outfit={appearance.outfit}
          accentColor={npc.accentColor}
          hasGlasses={npc.role === 'Mentor' || npc.role === 'Teacher'}
          animState={isHighlighted ? 'talk' : 'idle'}
        />
      </group>

      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 0]}>
        <ringGeometry args={[0.48, 0.6, 20]} />
        <meshBasicMaterial
          color={npc.accentColor}
          transparent
          opacity={isHighlighted ? 0.78 : 0.14}
        />
      </mesh>

      {isHighlighted && (
        <Html position={[0, 2.28, 0]} center distanceFactor={13} zIndexRange={[10, 0]}>
          <div className="pointer-events-none whitespace-nowrap rounded-lg border border-slate-700/40 bg-slate-900/90 px-3 py-1.5 text-center shadow-lg backdrop-blur-sm">
            <p className="text-[11px] font-semibold text-white">{npc.name}</p>
            <p className="text-[9px] font-medium uppercase tracking-wider text-blue-300">
              {npc.role}
            </p>
          </div>
        </Html>
      )}
    </group>
  );
};
