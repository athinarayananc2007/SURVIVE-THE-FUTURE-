import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TRAFFIC_SIGNAL_DEFS } from '../data/worldLayout';
import { RealisticCar } from './CityProps';
import {
  getTrafficSignalPhase,
  stepVehicles,
  VehicleState,
} from './vehiclePhysics';

interface VehicleSystemProps {
  vehiclesRef: React.MutableRefObject<VehicleState[]>;
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  paused: boolean;
}

const DynamicTrafficSignals: React.FC = () => {
  const ewRedRef = useRef<THREE.MeshStandardMaterial>(null);
  const ewYellowRef = useRef<THREE.MeshStandardMaterial>(null);
  const ewGreenRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    const phase = getTrafficSignalPhase(state.clock.elapsedTime);
    if (ewRedRef.current) {
      ewRedRef.current.emissiveIntensity = !phase.ewGreen && !phase.ewYellow ? 1.1 : 0.08;
    }
    if (ewYellowRef.current) {
      ewYellowRef.current.emissiveIntensity = phase.ewYellow ? 1.1 : 0.08;
    }
    if (ewGreenRef.current) {
      ewGreenRef.current.emissiveIntensity = phase.ewGreen ? 1.1 : 0.08;
    }
  });

  return (
    <group>
      {TRAFFIC_SIGNAL_DEFS.map((sig) => (
        <group key={sig.id} position={[sig.x, 0, sig.z]} rotation={[0, sig.rotationY, 0]}>
          <mesh castShadow position={[0, 2.4, 0]}>
            <cylinderGeometry args={[0.075, 0.095, 4.8, 8]} />
            <meshStandardMaterial color="#323944" metalness={0.65} roughness={0.4} />
          </mesh>
          <mesh position={[0.7, 4.55, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.055, 0.065, 1.5, 6]} />
            <meshStandardMaterial color="#323944" metalness={0.65} roughness={0.4} />
          </mesh>
          <mesh position={[1.28, 4.3, 0]}>
            <boxGeometry args={[0.26, 0.68, 0.22]} />
            <meshStandardMaterial color="#1F242B" roughness={0.5} metalness={0.4} />
          </mesh>
          <mesh position={[1.28, 4.49, 0.115]}>
            <circleGeometry args={[0.075, 10]} />
            <meshStandardMaterial ref={ewRedRef} color="#EF4444" emissive="#DC2626" emissiveIntensity={0.1} />
          </mesh>
          <mesh position={[1.28, 4.3, 0.115]}>
            <circleGeometry args={[0.075, 10]} />
            <meshStandardMaterial ref={ewYellowRef} color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.1} />
          </mesh>
          <mesh position={[1.28, 4.11, 0.115]}>
            <circleGeometry args={[0.075, 10]} />
            <meshStandardMaterial ref={ewGreenRef} color="#22C55E" emissive="#16A34A" emissiveIntensity={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const VehicleSystem: React.FC<VehicleSystemProps> = ({
  vehiclesRef,
  playerPosRef,
  paused,
}) => {
  const carGroupRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame((state, rawDelta) => {
    if (!paused) {
      stepVehicles(
        vehiclesRef.current,
        rawDelta,
        state.clock.elapsedTime,
        playerPosRef.current.x,
        playerPosRef.current.z
      );
    }

    const list = vehiclesRef.current;
    for (let i = 0; i < list.length; i++) {
      const grp = carGroupRefs.current[i];
      if (grp) {
        grp.position.set(list[i].x, 0, list[i].z);
        grp.rotation.y = list[i].yaw;
      }
    }
  });

  return (
    <group>
      <DynamicTrafficSignals />
      {vehiclesRef.current.map((v, i) => (
        <group
          key={v.id}
          ref={(el) => {
            carGroupRefs.current[i] = el;
          }}
          position={[v.x, 0, v.z]}
          rotation={[0, v.yaw, 0]}
        >
          <RealisticCar color={v.color} />
        </group>
      ))}
    </group>
  );
};
