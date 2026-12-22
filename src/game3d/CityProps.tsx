import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getCityTextures } from './textures';
import {
  LAMP_POSITIONS,
  PLANTER_POSITIONS,
  ROAD_CORRIDORS,
  TREE_POSITIONS,
} from '../data/worldLayout';

/**
 * Instanced multi-branch park trees — renders all 20 trees in just 4 draw calls total.
 */
export const InstancedTrees: React.FC = () => {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const canopyMainRef = useRef<THREE.InstancedMesh>(null);
  const canopySideRef = useRef<THREE.InstancedMesh>(null);
  const pitRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const leafHexes = ['#3A6B35', '#4C7A34', '#346244'];

    TREE_POSITIONS.forEach(([x, , z], i) => {
      const s = 0.9 + (i % 3) * 0.12;

      if (pitRef.current) {
        dummy.position.set(x, 0.024, z);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(s, s, 1);
        dummy.updateMatrix();
        pitRef.current.setMatrixAt(i, dummy.matrix);
      }

      if (trunkRef.current) {
        dummy.position.set(x, 1.35 * s, z);
        dummy.rotation.set(0, (i * 0.7) % Math.PI, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        trunkRef.current.setMatrixAt(i, dummy.matrix);
      }

      color.set(leafHexes[i % leafHexes.length]);
      if (canopyMainRef.current) {
        dummy.position.set(x, 3.25 * s, z);
        dummy.rotation.set(0, i * 0.9, 0);
        dummy.scale.set(1.15 * s, 0.92 * s, 1.1 * s);
        dummy.updateMatrix();
        canopyMainRef.current.setMatrixAt(i, dummy.matrix);
        canopyMainRef.current.setColorAt(i, color);
      }

      if (canopySideRef.current) {
        dummy.position.set(x + 0.62 * s, 3.65 * s, z + 0.2 * s);
        dummy.rotation.set(0.1, i * 1.3, 0);
        dummy.scale.set(0.85 * s, 0.75 * s, 0.85 * s);
        dummy.updateMatrix();
        canopySideRef.current.setMatrixAt(i, dummy.matrix);
        canopySideRef.current.setColorAt(i, color.clone().offsetHSL(0.01, 0, 0.04));
      }
    });

    if (pitRef.current) pitRef.current.instanceMatrix.needsUpdate = true;
    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
    if (canopyMainRef.current) {
      canopyMainRef.current.instanceMatrix.needsUpdate = true;
      if (canopyMainRef.current.instanceColor) canopyMainRef.current.instanceColor.needsUpdate = true;
    }
    if (canopySideRef.current) {
      canopySideRef.current.instanceMatrix.needsUpdate = true;
      if (canopySideRef.current.instanceColor) canopySideRef.current.instanceColor.needsUpdate = true;
    }
  }, []);

  const count = TREE_POSITIONS.length;

  return (
    <group>
      <instancedMesh ref={pitRef} args={[undefined, undefined, count]} receiveShadow>
        <circleGeometry args={[0.85, 12]} />
        <meshStandardMaterial color="#4A3E32" roughness={0.96} />
      </instancedMesh>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, count]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.27, 2.7, 8]} />
        <meshStandardMaterial color="#594636" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={canopyMainRef} args={[undefined, undefined, count]} castShadow receiveShadow>
        <icosahedronGeometry args={[1.22, 1]} />
        <meshStandardMaterial roughness={0.86} />
      </instancedMesh>
      <instancedMesh ref={canopySideRef} args={[undefined, undefined, count]} castShadow>
        <icosahedronGeometry args={[0.92, 1]} />
        <meshStandardMaterial roughness={0.86} />
      </instancedMesh>
    </group>
  );
};

/**
 * Instanced modern brushed-steel street lamps — renders all 12 lamps in 3 draw calls.
 */
export const InstancedStreetLamps: React.FC = () => {
  const poleRef = useRef<THREE.InstancedMesh>(null);
  const armRef = useRef<THREE.InstancedMesh>(null);
  const headRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    LAMP_POSITIONS.forEach(([x, z], i) => {
      const rotY = x < 0 ? 0 : Math.PI;
      const dir = Math.cos(rotY);

      if (poleRef.current) {
        dummy.position.set(x, 2.55, z);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        poleRef.current.setMatrixAt(i, dummy.matrix);
      }
      if (armRef.current) {
        dummy.position.set(x + 0.42 * dir, 5.05, z);
        dummy.rotation.set(0, rotY, Math.PI / 2);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        armRef.current.setMatrixAt(i, dummy.matrix);
      }
      if (headRef.current) {
        dummy.position.set(x + 0.82 * dir, 5.02, z);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        headRef.current.setMatrixAt(i, dummy.matrix);
      }
    });
    if (poleRef.current) poleRef.current.instanceMatrix.needsUpdate = true;
    if (armRef.current) armRef.current.instanceMatrix.needsUpdate = true;
    if (headRef.current) headRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  const count = LAMP_POSITIONS.length;
  return (
    <group>
      <instancedMesh ref={poleRef} args={[undefined, undefined, count]} castShadow>
        <cylinderGeometry args={[0.055, 0.11, 5.1, 8]} />
        <meshStandardMaterial color="#3F4854" metalness={0.7} roughness={0.36} />
      </instancedMesh>
      <instancedMesh ref={armRef} args={[undefined, undefined, count]}>
        <cylinderGeometry args={[0.04, 0.05, 0.9, 6]} />
        <meshStandardMaterial color="#3F4854" metalness={0.7} roughness={0.36} />
      </instancedMesh>
      <instancedMesh ref={headRef} args={[undefined, undefined, count]}>
        <boxGeometry args={[0.48, 0.1, 0.24]} />
        <meshStandardMaterial color="#272D35" metalness={0.65} roughness={0.35} />
      </instancedMesh>
    </group>
  );
};

/**
 * Instanced concrete planter boxes with greenery — 2 draw calls total.
 */
export const InstancedPlanters: React.FC = () => {
  const textures = useMemo(() => getCityTextures(), []);
  const boxRef = useRef<THREE.InstancedMesh>(null);
  const shrubRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    PLANTER_POSITIONS.forEach(([x, z], i) => {
      if (boxRef.current) {
        dummy.position.set(x, 0.32, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        boxRef.current.setMatrixAt(i, dummy.matrix);
      }
      if (shrubRef.current) {
        dummy.position.set(x, 0.78, z);
        dummy.rotation.set(0, i * 0.8, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        shrubRef.current.setMatrixAt(i, dummy.matrix);
      }
    });
    if (boxRef.current) boxRef.current.instanceMatrix.needsUpdate = true;
    if (shrubRef.current) shrubRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  const count = PLANTER_POSITIONS.length;
  return (
    <group>
      <instancedMesh ref={boxRef} args={[undefined, undefined, count]} castShadow receiveShadow>
        <boxGeometry args={[1.4, 0.64, 1.4]} />
        <meshStandardMaterial
          map={textures.concrete.map}
          bumpMap={textures.concrete.bumpMap}
          bumpScale={0.015}
          roughness={0.86}
        />
      </instancedMesh>
      <instancedMesh ref={shrubRef} args={[undefined, undefined, count]} castShadow>
        <icosahedronGeometry args={[0.52, 1]} />
        <meshStandardMaterial color="#3B6E3A" roughness={0.86} />
      </instancedMesh>
    </group>
  );
};

/**
 * Instanced dashed yellow road centerlines across all 7 corridors — 1 draw call total.
 */
export const InstancedRoadMarkings: React.FC = () => {
  const dashRef = useRef<THREE.InstancedMesh>(null);

  const dashes = useMemo(() => {
    const list: { x: number; z: number; rotY: number }[] = [];
    for (const r of ROAD_CORRIDORS) {
      for (let pos = r.min + 3; pos <= r.max - 3; pos += 6.2) {
        if (r.axis === 'z') {
          // Skip markings inside intersections
          if (Math.abs(pos - -38.5) < 4.5 || Math.abs(pos - -11.8) < 4.5 || Math.abs(pos - 40.0) < 4.5) {
            continue;
          }
          list.push({ x: r.center, z: pos, rotY: 0 });
        } else {
          if (
            Math.abs(pos - -39.5) < 4.5 ||
            Math.abs(pos - -13.5) < 4.5 ||
            Math.abs(pos - 13.5) < 4.5 ||
            Math.abs(pos - 39.5) < 4.5
          ) {
            continue;
          }
          list.push({ x: pos, z: r.center, rotY: Math.PI / 2 });
        }
      }
    }
    return list;
  }, []);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    dashes.forEach((d, i) => {
      if (dashRef.current) {
        dummy.position.set(d.x, 0.045, d.z);
        dummy.rotation.set(-Math.PI / 2, 0, d.rotY);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        dashRef.current.setMatrixAt(i, dummy.matrix);
      }
    });
    if (dashRef.current) dashRef.current.instanceMatrix.needsUpdate = true;
  }, [dashes]);

  return (
    <instancedMesh ref={dashRef} args={[undefined, undefined, dashes.length]}>
      <planeGeometry args={[0.16, 2.8]} />
      <meshStandardMaterial color="#EAB308" roughness={0.68} />
    </instancedMesh>
  );
};

/**
 * Wood & cast-iron park bench.
 */
export const ParkBench: React.FC<{
  x: number;
  z: number;
  rotationY?: number;
}> = ({ x, z, rotationY = 0 }) => {
  const textures = useMemo(() => getCityTextures(), []);
  return (
    <group position={[x, 0, z]} rotation={[0, rotationY, 0]}>
      <mesh castShadow receiveShadow position={[0, 0.46, 0]}>
        <boxGeometry args={[1.95, 0.07, 0.52]} />
        <meshStandardMaterial
          map={textures.wood.map}
          bumpMap={textures.wood.bumpMap}
          bumpScale={0.015}
          roughness={0.75}
        />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.78, -0.24]} rotation={[-0.18, 0, 0]}>
        <boxGeometry args={[1.95, 0.36, 0.06]} />
        <meshStandardMaterial
          map={textures.wood.map}
          bumpMap={textures.wood.bumpMap}
          bumpScale={0.015}
          roughness={0.75}
        />
      </mesh>
      {[-0.78, 0.78].map((lx) => (
        <group key={lx} position={[lx, 0, 0]}>
          <mesh position={[0, 0.23, 0.18]}>
            <boxGeometry args={[0.07, 0.46, 0.07]} />
            <meshStandardMaterial color="#272D36" metalness={0.65} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.42, -0.18]}>
            <boxGeometry args={[0.07, 0.84, 0.07]} />
            <meshStandardMaterial color="#272D36" metalness={0.65} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// Shared static vehicle geometries & materials (reused across parked & moving cars)
const SHARED_TIRE_GEO = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14);
const SHARED_RIM_GEO = new THREE.CylinderGeometry(0.2, 0.2, 0.255, 10);
const SHARED_TIRE_MAT = new THREE.MeshStandardMaterial({ color: '#1F2226', roughness: 0.9 });
const SHARED_RIM_MAT = new THREE.MeshStandardMaterial({ color: '#BFC6D0', metalness: 0.82, roughness: 0.24 });
const SHARED_GLASS_MAT = new THREE.MeshStandardMaterial({ color: '#1D2D3D', metalness: 0.65, roughness: 0.12 });
const SHARED_HEADLIGHT_MAT = new THREE.MeshStandardMaterial({ color: '#F8FAFC', emissive: '#FFF8E1', emissiveIntensity: 0.35, roughness: 0.15 });
const SHARED_TAILLIGHT_MAT = new THREE.MeshStandardMaterial({ color: '#B91C1C', emissive: '#DC2626', emissiveIntensity: 0.4, roughness: 0.2 });

/**
 * Multi-part realistic sedan using shared materials & geometries for high FPS.
 */
export const RealisticCar: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  color?: string;
}> = ({ position = [0, 0, 0], rotationY = 0, color = '#C8D0DA' }) => {
  const paintMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        metalness: 0.62,
        roughness: 0.24,
        envMapIntensity: 1.25,
      }),
    [color]
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh castShadow receiveShadow position={[0, 0.56, 0]} material={paintMat}>
        <boxGeometry args={[1.92, 0.56, 4.35]} />
      </mesh>
      <mesh castShadow position={[0, 0.82, 1.38]} rotation={[0.08, 0, 0]} material={paintMat}>
        <boxGeometry args={[1.82, 0.14, 1.38]} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 1.12, -0.18]} material={paintMat}>
        <boxGeometry args={[1.64, 0.58, 2.18]} />
      </mesh>
      <mesh position={[0, 1.1, 0.92]} rotation={[-0.42, 0, 0]} material={SHARED_GLASS_MAT}>
        <boxGeometry args={[1.5, 0.54, 0.08]} />
      </mesh>
      <mesh position={[0, 1.1, -1.28]} rotation={[0.42, 0, 0]} material={SHARED_GLASS_MAT}>
        <boxGeometry args={[1.5, 0.52, 0.08]} />
      </mesh>
      <mesh position={[0.83, 1.13, -0.18]} material={SHARED_GLASS_MAT}>
        <boxGeometry args={[0.03, 0.42, 1.85]} />
      </mesh>
      <mesh position={[-0.83, 1.13, -0.18]} material={SHARED_GLASS_MAT}>
        <boxGeometry args={[0.03, 0.42, 1.85]} />
      </mesh>
      <mesh position={[0, 0.5, 2.18]}>
        <boxGeometry args={[1.05, 0.24, 0.04]} />
        <meshStandardMaterial color="#1E2228" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[0.66, 0.63, 2.18]} material={SHARED_HEADLIGHT_MAT}>
        <boxGeometry args={[0.38, 0.14, 0.04]} />
      </mesh>
      <mesh position={[-0.66, 0.63, 2.18]} material={SHARED_HEADLIGHT_MAT}>
        <boxGeometry args={[0.38, 0.14, 0.04]} />
      </mesh>
      <mesh position={[0.64, 0.65, -2.18]} material={SHARED_TAILLIGHT_MAT}>
        <boxGeometry args={[0.42, 0.13, 0.04]} />
      </mesh>
      <mesh position={[-0.64, 0.65, -2.18]} material={SHARED_TAILLIGHT_MAT}>
        <boxGeometry args={[0.42, 0.13, 0.04]} />
      </mesh>
      {[
        [0.92, 0.34, 1.32],
        [-0.92, 0.34, 1.32],
        [0.92, 0.34, -1.32],
        [-0.92, 0.34, -1.32],
      ].map(([wx, wy, wz], idx) => (
        <group key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
          <mesh geometry={SHARED_TIRE_GEO} material={SHARED_TIRE_MAT} />
          <mesh geometry={SHARED_RIM_GEO} material={SHARED_RIM_MAT} />
        </group>
      ))}
    </group>
  );
};
