import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, Sky } from '@react-three/drei';
import * as THREE from 'three';
import { NPCS } from '../data/worldLayout';
import { BuildingInteriorDef } from '../data/BuildingRegistry';
import { AvatarId, LifeStageId } from '../types/game';
import { CityWorld } from './CityWorld';
import { InteriorSceneManager } from './InteriorSceneManager';
import { NPCActor } from './NPCActor';
import { NearbyTarget, PlayerController } from './PlayerController';
import { WaypointSystem } from './WaypointSystem';
import { VehicleSystem } from './VehicleSystem';
import { createInitialVehicles, VehicleState } from './vehiclePhysics';
import { preloadCityTextures } from './textures';
import { ActiveWaypoint } from '../components/hud/NavigationManager';
import { PerfProbe, PerfSnapshot } from '../components/hud/DevPerformanceMonitor';

interface GameWorldCanvasProps {
  avatarId: AvatarId;
  stageId: LifeStageId;
  paused: boolean;
  currentInterior: BuildingInteriorDef | null;
  spawnOverride: { x: number; z: number; yaw: number; token: number } | null;
  waypoint: ActiveWaypoint | null;
  nearbyTarget: NearbyTarget;
  onNearbyChange: (target: NearbyTarget) => void;
  onInteract: (target: NearbyTarget) => void;
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  playerYawRef: React.MutableRefObject<number>;
  pointerLocked: boolean;
  onPointerLockChange: (locked: boolean) => void;
  onPointerLockExited?: () => void;
  perfMetricsRef?: React.MutableRefObject<PerfSnapshot>;
}

export const GameWorldCanvas: React.FC<GameWorldCanvasProps> = ({
  avatarId,
  stageId,
  paused,
  currentInterior,
  spawnOverride,
  waypoint,
  nearbyTarget,
  onNearbyChange,
  onInteract,
  playerPosRef,
  playerYawRef,
  pointerLocked,
  onPointerLockChange,
  onPointerLockExited,
  perfMetricsRef,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dragMovedRef = useRef(false);
  const wasLockedRef = useRef(false);
  const vehiclesRef = useRef<VehicleState[]>(createInitialVehicles());

  const [assetsReady, setAssetsReady] = useState(false);
  const [loadPct, setLoadPct] = useState(0);
  const [loadLabel, setLoadLabel] = useState('Preparing city environment...');
  const [loadError, setLoadError] = useState<string | null>(null);

  // Progressive non-blocking asset loading on mount
  useEffect(() => {
    let active = true;
    preloadCityTextures((pct, label) => {
      if (!active) return;
      setLoadPct(pct);
      setLoadLabel(label);
    })
      .then(() => {
        if (active) setAssetsReady(true);
      })
      .catch(() => {
        if (active) {
          setLoadError('Some textures fell back to defaults.');
          setAssetsReady(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDragMovedChange = useCallback((dragged: boolean) => {
    dragMovedRef.current = dragged;
  }, []);

  useEffect(() => {
    const handleLockChange = () => {
      const canvas = wrapperRef.current?.querySelector('canvas');
      const locked = Boolean(canvas && document.pointerLockElement === canvas);
      if (wasLockedRef.current && !locked) {
        onPointerLockExited?.();
      }
      wasLockedRef.current = locked;
      onPointerLockChange(locked);
      if (locked) {
        wrapperRef.current?.focus({ preventScroll: true });
      }
    };

    const handleLockError = () => {
      wasLockedRef.current = false;
      onPointerLockChange(false);
    };

    document.addEventListener('pointerlockchange', handleLockChange);
    document.addEventListener('pointerlockerror', handleLockError);
    return () => {
      document.removeEventListener('pointerlockchange', handleLockChange);
      document.removeEventListener('pointerlockerror', handleLockError);
    };
  }, [onPointerLockChange, onPointerLockExited]);

  useEffect(() => {
    if (paused && document.pointerLockElement) {
      try {
        document.exitPointerLock?.();
      } catch {
        // ignore
      }
    } else if (!paused && assetsReady) {
      wrapperRef.current?.focus({ preventScroll: true });
    }
  }, [paused, assetsReady]);

  const handleCanvasClick = useCallback(() => {
    if (paused || !assetsReady) return;
    if (dragMovedRef.current) {
      dragMovedRef.current = false;
      return;
    }
    wrapperRef.current?.focus({ preventScroll: true });
    const canvas = wrapperRef.current?.querySelector('canvas');
    if (canvas && document.pointerLockElement !== canvas) {
      try {
        const res = canvas.requestPointerLock?.() as unknown as Promise<void> | undefined;
        if (res && typeof res.catch === 'function') {
          res.catch(() => {
            // Drag-orbit fallback remains active
          });
        }
      } catch {
        // ignore
      }
    }
  }, [paused, assetsReady]);

  const activeTargetId = nearbyTarget
    ? `${nearbyTarget.kind}:${'buildingId' in nearbyTarget.data ? nearbyTarget.data.buildingId : nearbyTarget.data.id}`
    : null;

  return (
    <div
      ref={wrapperRef}
      tabIndex={0}
      onClick={handleCanvasClick}
      className={`relative h-full w-full select-none overflow-hidden bg-[#0B1222] outline-none ${
        pointerLocked && !paused ? 'cursor-none' : 'cursor-grab active:cursor-grabbing'
      }`}
    >
      {!assetsReady ? (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#070A11] px-6 text-center">
          <div className="w-full max-w-sm space-y-4">
            <p className="font-display text-sm font-semibold tracking-[0.16em] text-blue-300">
              SURVIVE THE FUTURE
            </p>
            <h2 className="font-display text-xl font-semibold text-white">
              Building City World
            </h2>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-brand-blue transition-all duration-150"
                style={{ width: `${loadPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{loadLabel}</span>
              <span className="num text-slate-200">{loadPct}%</span>
            </div>
            {loadError && <p className="text-xs text-amber-300">{loadError}</p>}
          </div>
        </div>
      ) : (
        <Canvas
          shadows
          dpr={[1, 1.35]}
          camera={{ fov: 56, near: 0.1, far: 185, position: [-15, 4, -8] }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
          }}
        >
          {import.meta.env.DEV && perfMetricsRef && <PerfProbe metricsRef={perfMetricsRef} />}

          {currentInterior ? (
            <InteriorSceneManager
              interior={currentInterior}
              activeTargetId={activeTargetId}
            />
          ) : (
            <>
              <color attach="background" args={['#CFE1F2']} />
              <fog attach="fog" args={['#D5E4F3', 50, 140]} />
              <Sky
                distance={450000}
                sunPosition={[85, 52, 48]}
                inclination={0.55}
                azimuth={0.25}
                turbidity={4}
                rayleigh={0.85}
                mieCoefficient={0.004}
                mieDirectionalG={0.8}
              />

              <Environment resolution={128} frames={1}>
                <Lightformer
                  form="ring"
                  intensity={1.6}
                  position={[0, 12, 0]}
                  rotation={[Math.PI / 2, 0, 0]}
                  scale={28}
                  color="#CBE2FA"
                />
                <Lightformer
                  form="circle"
                  intensity={2.4}
                  position={[18, 14, 12]}
                  scale={8}
                  color="#FFF5DF"
                />
                <Lightformer
                  form="rect"
                  intensity={0.7}
                  position={[0, -6, 0]}
                  rotation={[-Math.PI / 2, 0, 0]}
                  scale={[40, 40, 1]}
                  color="#6B7560"
                />
              </Environment>

              <hemisphereLight args={['#CBE0F7', '#6E7461', 0.95]} />
              <directionalLight
                castShadow
                position={[44, 56, 32]}
                intensity={2.4}
                color="#FFF6E5"
                shadow-mapSize={[1024, 1024]}
                shadow-camera-left={-48}
                shadow-camera-right={48}
                shadow-camera-top={48}
                shadow-camera-bottom={-48}
                shadow-camera-near={10}
                shadow-camera-far={155}
                shadow-bias={-0.0004}
                shadow-normalBias={0.03}
              />
              <directionalLight position={[-30, 20, -24]} intensity={0.42} color="#B8D4F5" />

              <CityWorld
                activeBuildingId={nearbyTarget?.kind === 'enter' ? nearbyTarget.data.buildingId : null}
                activeStationId={nearbyTarget?.kind === 'station' ? nearbyTarget.data.id : null}
              />

              <VehicleSystem
                vehiclesRef={vehiclesRef}
                playerPosRef={playerPosRef}
                paused={paused}
              />

              <WaypointSystem waypoint={waypoint} playerPosRef={playerPosRef} />

              {NPCS.map((npc) => (
                <NPCActor
                  key={npc.id}
                  npc={npc}
                  isHighlighted={nearbyTarget?.kind === 'npc' && nearbyTarget.data.id === npc.id}
                  playerPosRef={playerPosRef}
                />
              ))}
            </>
          )}

          <PlayerController
            avatarId={avatarId}
            stageId={stageId}
            paused={paused}
            currentInterior={currentInterior}
            spawnOverride={spawnOverride}
            vehiclesRef={vehiclesRef}
            playerPosRef={playerPosRef}
            playerYawRef={playerYawRef}
            onNearbyChange={onNearbyChange}
            onInteract={onInteract}
            onDragMovedChange={handleDragMovedChange}
          />
        </Canvas>
      )}
    </div>
  );
};
