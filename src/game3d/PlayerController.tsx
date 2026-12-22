import React, { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  InteractiveStationDef,
  NPCDef,
  NPCS,
  resolveCameraOcclusion,
  resolveWorldCollisions,
  SPAWN_POSITION,
} from '../data/worldLayout';
import {
  BUILDING_INTERIORS,
  BuildingInteriorDef,
  interiorObjectToStation,
  resolveInteriorCollisions,
} from '../data/BuildingRegistry';
import { resolveDynamicVehicleCollisions, VehicleState } from './vehiclePhysics';
import { AvatarId, LifeStageId } from '../types/game';
import { AVATAR_OPTIONS } from '../data/lifeStages';
import { CharacterAnimState, HumanCharacter } from './HumanCharacter';

export type NearbyTarget =
  | { kind: 'station'; data: InteractiveStationDef; dist: number }
  | { kind: 'npc'; data: NPCDef; dist: number }
  | { kind: 'enter'; data: BuildingInteriorDef; dist: number }
  | { kind: 'exit'; data: BuildingInteriorDef; dist: number }
  | null;

const PLAZA_BENCH_STATION: InteractiveStationDef = {
  id: 'st_plaza_bench',
  kind: 'community_bench',
  label: 'Community Plaza',
  prompt: 'Reflect & Check World Evolution',
  district: 'Community Plaza',
  x: 0,
  z: 4.8,
  radius: 2.8,
  color: '#4F8EF7',
};

interface PlayerControllerProps {
  avatarId: AvatarId;
  stageId: LifeStageId;
  paused: boolean;
  currentInterior: BuildingInteriorDef | null;
  spawnOverride: { x: number; z: number; yaw: number; token: number } | null;
  vehiclesRef?: React.MutableRefObject<VehicleState[]>;
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  playerYawRef: React.MutableRefObject<number>;
  onNearbyChange: (target: NearbyTarget) => void;
  onInteract: (target: NearbyTarget) => void;
  onDragMovedChange?: (dragged: boolean) => void;
}

function isTypingElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

const MOVEMENT_CODES = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
  'ShiftLeft',
  'ShiftRight',
]);

const SHOULDER_RIGHT_OFFSET = 0.68;
const SHOULDER_HEIGHT = 1.62;
const DEFAULT_CAM_DIST = 5.4;
const INTERIOR_CAM_DIST = 4.2;
const MIN_CAM_DIST = 2.6;
const MAX_CAM_DIST = 10.5;
const MIN_PITCH = -0.32;
const MAX_PITCH = 1.18;

export const PlayerController: React.FC<PlayerControllerProps> = ({
  avatarId,
  stageId,
  paused,
  currentInterior,
  spawnOverride,
  vehiclesRef,
  playerPosRef,
  playerYawRef,
  onNearbyChange,
  onInteract,
  onDragMovedChange,
}) => {
  const { camera, gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);

  const keysRef = useRef<Set<string>>(new Set());
  const posRef = useRef(new THREE.Vector3(...SPAWN_POSITION));
  const velYRef = useRef(0);
  const groundedRef = useRef(true);

  const charYawRef = useRef(1.03);
  const camYawRef = useRef(-2.11);
  const camPitchRef = useRef(0.22);
  const camDistRef = useRef(DEFAULT_CAM_DIST);
  const smoothPivotRef = useRef(
    new THREE.Vector3(SPAWN_POSITION[0], SPAWN_POSITION[1] + SHOULDER_HEIGHT, SPAWN_POSITION[2])
  );
  const currentCamDistRef = useRef(DEFAULT_CAM_DIST);

  const isDraggingRef = useRef(false);
  const dragDistAccumRef = useRef(0);
  const lastMouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const lastNearbyIdRef = useRef<string | null>(null);
  const latestNearbyRef = useRef<NearbyTarget>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const interiorRef = useRef<BuildingInteriorDef | null>(currentInterior);
  interiorRef.current = currentInterior;

  const [animState, setAnimState] = useState<CharacterAnimState>('idle');
  const animStateRef = useRef<CharacterAnimState>('idle');
  const speedRatioRef = useRef(0);

  const avatarMeta = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];
  const isChild = stageId === 'childhood';
  const isSenior = stageId === 'later_life';
  const isMid = stageId === 'midlife';

  // Handle seamless spawn transitions when entering or exiting buildings
  useEffect(() => {
    if (!spawnOverride) return;
    posRef.current.set(spawnOverride.x, 0, spawnOverride.z);
    velYRef.current = 0;
    groundedRef.current = true;
    charYawRef.current = spawnOverride.yaw;
    camYawRef.current = spawnOverride.yaw + Math.PI;
    camPitchRef.current = interiorRef.current ? 0.24 : 0.22;
    camDistRef.current = interiorRef.current ? INTERIOR_CAM_DIST : DEFAULT_CAM_DIST;
    currentCamDistRef.current = camDistRef.current;
    smoothPivotRef.current.set(
      spawnOverride.x,
      isChild ? 1.38 : SHOULDER_HEIGHT,
      spawnOverride.z
    );
    playerPosRef.current.copy(posRef.current);
    playerYawRef.current = charYawRef.current;
    lastNearbyIdRef.current = null;
    latestNearbyRef.current = null;
    onNearbyChange(null);
  }, [spawnOverride?.token, isChild, onNearbyChange, playerPosRef, playerYawRef]);

  useEffect(() => {
    playerPosRef.current.copy(posRef.current);
    if (paused) {
      keysRef.current.clear();
      isDraggingRef.current = false;
    }
  }, [paused, playerPosRef]);

  useEffect(() => {
    const dom = gl.domElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTypingElement(e.target)) return;
      if (pausedRef.current) return;

      const code = e.code;
      if (MOVEMENT_CODES.has(code)) {
        e.preventDefault();
      }
      keysRef.current.add(code);

      if (code === 'KeyE' && !e.repeat && latestNearbyRef.current) {
        onInteract(latestNearbyRef.current);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const clearInputs = () => {
      keysRef.current.clear();
      isDraggingRef.current = false;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) clearInputs();
    };

    const applyLookDelta = (rawDx: number, rawDy: number, mult = 1) => {
      const dx = Math.max(-120, Math.min(120, rawDx));
      const dy = Math.max(-120, Math.min(120, rawDy));
      const sensitivity = 0.0026 * mult;

      camYawRef.current -= dx * sensitivity;
      if (camYawRef.current > Math.PI) camYawRef.current -= Math.PI * 2;
      if (camYawRef.current < -Math.PI) camYawRef.current += Math.PI * 2;

      camPitchRef.current = Math.max(
        MIN_PITCH,
        Math.min(MAX_PITCH, camPitchRef.current + dy * sensitivity)
      );
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (pausedRef.current) return;

      if (document.pointerLockElement === dom) {
        applyLookDelta(e.movementX, e.movementY, 1.0);
      } else if (isDraggingRef.current) {
        const dx = e.clientX - lastMouseRef.current.x;
        const dy = e.clientY - lastMouseRef.current.y;
        lastMouseRef.current = { x: e.clientX, y: e.clientY };
        dragDistAccumRef.current += Math.hypot(dx, dy);
        if (dragDistAccumRef.current > 6) {
          onDragMovedChange?.(true);
        }
        applyLookDelta(dx, dy, 1.45);
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (pausedRef.current) return;
      if (e.button === 0 || e.button === 2) {
        isDraggingRef.current = true;
        dragDistAccumRef.current = 0;
        onDragMovedChange?.(false);
        lastMouseRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (!pausedRef.current) e.preventDefault();
    };

    const handleWheel = (e: WheelEvent) => {
      if (pausedRef.current) return;
      const maxD = interiorRef.current ? 6.2 : MAX_CAM_DIST;
      camDistRef.current = Math.max(MIN_CAM_DIST, Math.min(maxD, camDistRef.current + e.deltaY * 0.004));
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearInputs);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('mousemove', handleMouseMove);
    dom.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    dom.addEventListener('contextmenu', handleContextMenu);
    dom.addEventListener('wheel', handleWheel, { passive: true });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearInputs);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('mousemove', handleMouseMove);
      dom.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      dom.removeEventListener('contextmenu', handleContextMenu);
      dom.removeEventListener('wheel', handleWheel);
    };
  }, [gl.domElement, onInteract, onDragMovedChange]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const keys = keysRef.current;
    const activeInt = interiorRef.current;

    let moving = false;
    let running = false;

    const camYaw = camYawRef.current;
    const camPitch = camPitchRef.current;

    const camForwardX = -Math.sin(camYaw);
    const camForwardZ = -Math.cos(camYaw);
    const camRightX = Math.cos(camYaw);
    const camRightZ = -Math.sin(camYaw);

    if (!pausedRef.current) {
      const forward =
        (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
        (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      const strafe =
        (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
        (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
      running = keys.has('ShiftLeft') || keys.has('ShiftRight');

      const inputLen = Math.hypot(forward, strafe);
      if (inputLen > 0) {
        moving = true;
        const speed = running ? (activeInt ? 6.8 : 9.6) : activeInt ? 4.4 : 5.4;
        const fNorm = forward / inputLen;
        const sNorm = strafe / inputLen;

        const dirX = camForwardX * fNorm + camRightX * sNorm;
        const dirZ = camForwardZ * fNorm + camRightZ * sNorm;

        const stepX = dirX * speed * dt;
        const stepZ = dirZ * speed * dt;

        let [nx, nz] = activeInt
          ? resolveInteriorCollisions(activeInt, posRef.current.x + stepX, posRef.current.z + stepZ, 0.5)
          : resolveWorldCollisions(posRef.current.x + stepX, posRef.current.z + stepZ, 0.55);

        if (!activeInt && vehiclesRef) {
          [nx, nz] = resolveDynamicVehicleCollisions(vehiclesRef.current, nx, nz, 0.55);
        }

        posRef.current.x = nx;
        posRef.current.z = nz;

        const targetCharYaw = Math.atan2(dirX, dirZ);
        let diff = targetCharYaw - charYawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        charYawRef.current += diff * Math.min(1, dt * 13);
        speedRatioRef.current = running ? 1.0 : 0.85;
      } else {
        speedRatioRef.current = 0;
      }

      if (keys.has('Space') && groundedRef.current) {
        velYRef.current = 8.0;
        groundedRef.current = false;
      }
    }

    if (!groundedRef.current) {
      velYRef.current -= 22.0 * dt;
      posRef.current.y += velYRef.current * dt;
      if (posRef.current.y <= 0) {
        posRef.current.y = 0;
        velYRef.current = 0;
        groundedRef.current = true;
      }
    }

    const nextAnim: CharacterAnimState = !groundedRef.current
      ? 'jump'
      : moving
        ? running
          ? 'run'
          : 'walk'
        : 'idle';

    if (nextAnim !== animStateRef.current) {
      animStateRef.current = nextAnim;
      setAnimState(nextAnim);
    }

    if (groupRef.current) {
      groupRef.current.position.copy(posRef.current);
      groupRef.current.rotation.y = charYawRef.current;
    }
    if (!activeInt) {
      playerPosRef.current.copy(posRef.current);
      playerYawRef.current = charYawRef.current;
    }

    // Over-the-shoulder camera
    const targetPivotX = posRef.current.x + camRightX * SHOULDER_RIGHT_OFFSET;
    const targetPivotY = posRef.current.y + (isChild ? 1.38 : SHOULDER_HEIGHT);
    const targetPivotZ = posRef.current.z + camRightZ * SHOULDER_RIGHT_OFFSET;

    const pivotLerp = Math.min(1, dt * 16);
    smoothPivotRef.current.x = THREE.MathUtils.lerp(smoothPivotRef.current.x, targetPivotX, pivotLerp);
    smoothPivotRef.current.y = THREE.MathUtils.lerp(smoothPivotRef.current.y, targetPivotY, pivotLerp);
    smoothPivotRef.current.z = THREE.MathUtils.lerp(smoothPivotRef.current.z, targetPivotZ, pivotLerp);

    const cosPitch = Math.cos(camPitch);
    const sinPitch = Math.sin(camPitch);

    let desiredCamX = smoothPivotRef.current.x - camForwardX * cosPitch * camDistRef.current;
    let desiredCamY = smoothPivotRef.current.y + sinPitch * camDistRef.current;
    let desiredCamZ = smoothPivotRef.current.z - camForwardZ * cosPitch * camDistRef.current;

    if (activeInt) {
      // Clamp camera cleanly inside the interior walls and ceiling
      const pad = 0.45;
      desiredCamX = Math.max(-activeInt.halfW + pad, Math.min(activeInt.halfW - pad, desiredCamX));
      desiredCamZ = Math.max(-activeInt.halfD + pad, Math.min(activeInt.halfD - pad, desiredCamZ));
      desiredCamY = Math.max(0.6, Math.min(activeInt.wallH - 0.35, desiredCamY));
      camera.position.set(desiredCamX, desiredCamY, desiredCamZ);
    } else {
      const [occX, occY, occZ] = resolveCameraOcclusion(
        smoothPivotRef.current.x,
        smoothPivotRef.current.y,
        smoothPivotRef.current.z,
        desiredCamX,
        desiredCamY,
        desiredCamZ,
        0.45
      );
      const occludedDist = Math.hypot(
        occX - smoothPivotRef.current.x,
        occY - smoothPivotRef.current.y,
        occZ - smoothPivotRef.current.z
      );
      if (occludedDist < currentCamDistRef.current) {
        currentCamDistRef.current = occludedDist;
      } else {
        currentCamDistRef.current = THREE.MathUtils.lerp(
          currentCamDistRef.current,
          Math.min(camDistRef.current, occludedDist),
          Math.min(1, dt * 7)
        );
      }
      const finalCamX = smoothPivotRef.current.x - camForwardX * cosPitch * currentCamDistRef.current;
      const finalCamY = Math.max(0.55, smoothPivotRef.current.y + sinPitch * currentCamDistRef.current);
      const finalCamZ = smoothPivotRef.current.z - camForwardZ * cosPitch * currentCamDistRef.current;
      camera.position.set(finalCamX, finalCamY, finalCamZ);
    }

    const lookDistance = 24;
    const lookAtX = smoothPivotRef.current.x + camForwardX * cosPitch * lookDistance;
    const lookAtY = smoothPivotRef.current.y - sinPitch * lookDistance;
    const lookAtZ = smoothPivotRef.current.z + camForwardZ * cosPitch * lookDistance;
    camera.lookAt(lookAtX, lookAtY, lookAtZ);

    // Proximity detection: INTERIOR vs EXTERIOR
    let closest: NearbyTarget = null;
    if (activeInt) {
      const exitDist = Math.hypot(
        posRef.current.x - activeInt.exitX,
        posRef.current.z - activeInt.exitZ
      );
      if (exitDist <= activeInt.exitRadius) {
        closest = { kind: 'exit', data: activeInt, dist: exitDist };
      }
      for (const obj of activeInt.objects) {
        const dist = Math.hypot(posRef.current.x - obj.x, posRef.current.z - obj.z);
        if (dist <= obj.radius && (!closest || dist < closest.dist)) {
          closest = {
            kind: 'station',
            data: interiorObjectToStation(obj, activeInt.name),
            dist,
          };
        }
      }
    } else {
      // Exterior: real building entrances ("Press E to Enter <Building>")
      for (const b of BUILDING_INTERIORS) {
        const dist = Math.hypot(posRef.current.x - b.doorX, posRef.current.z - b.doorZ);
        if (dist <= 3.0 && (!closest || dist < closest.dist)) {
          closest = { kind: 'enter', data: b, dist };
        }
      }
      // Central plaza reflection marker
      const plazaDist = Math.hypot(
        posRef.current.x - PLAZA_BENCH_STATION.x,
        posRef.current.z - PLAZA_BENCH_STATION.z
      );
      if (plazaDist <= PLAZA_BENCH_STATION.radius && (!closest || plazaDist < closest.dist)) {
        closest = { kind: 'station', data: PLAZA_BENCH_STATION, dist: plazaDist };
      }
      // Exterior NPCs
      for (const npc of NPCS) {
        const dist = Math.hypot(posRef.current.x - npc.x, posRef.current.z - npc.z);
        if (dist <= 3.2 && (!closest || dist < closest.dist)) {
          closest = { kind: 'npc', data: npc, dist };
        }
      }
    }

    const nextId = closest
      ? `${closest.kind}:${'buildingId' in closest.data ? closest.data.buildingId : closest.data.id}`
      : null;

    if (nextId !== lastNearbyIdRef.current) {
      lastNearbyIdRef.current = nextId;
      latestNearbyRef.current = closest;
      onNearbyChange(closest);
    }
  });

  return (
    <group ref={groupRef} position={SPAWN_POSITION}>
      <HumanCharacter
        shirtColor="#284B7A"
        pantsColor="#232934"
        hairColor={isSenior ? '#B8BEC6' : '#241C16'}
        skinColor="#DBB394"
        hairStyle="parted"
        outfit="jacket"
        accentColor={avatarMeta.primary}
        scale={isChild ? 0.84 : 1.0}
        hasGlasses={isMid || isSenior}
        animState={animState}
        speedRatio={speedRatioRef.current}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.42, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.34} />
      </mesh>
    </group>
  );
};
