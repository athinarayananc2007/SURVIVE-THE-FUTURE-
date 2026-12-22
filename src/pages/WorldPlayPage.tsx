import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BatteryCharging,
  DoorOpen,
  Menu,
  MousePointerClick,
  Target,
  Volume2,
  VolumeX,
  Wallet,
} from 'lucide-react';
import * as THREE from 'three';
import { useGame } from '../context/GameContext';
import { STAGE_MAP } from '../data/lifeStages';
import { BuildingInteriorDef } from '../data/BuildingRegistry';
import { GameWorldCanvas } from '../game3d/GameWorldCanvas';
import { NearbyTarget } from '../game3d/PlayerController';
import { InteractiveMinimap } from '../components/hud/InteractiveMinimap';
import { FullMapView } from '../components/hud/FullMapView';
import { useNavigationManager } from '../components/hud/NavigationManager';
import { DevPerformanceMonitor, PerfSnapshot } from '../components/hud/DevPerformanceMonitor';
import { NPCDialogueModal } from '../components/hud/NPCDialogueModal';
import { StationModal } from '../components/hud/StationModal';
import { ManagementMenu } from '../components/hud/ManagementMenu';
import { NavSection } from '../types/game';
import { formatCredits } from '../utils/format';
import { audioService } from '../services/audioService';

export const WorldPlayPage: React.FC = () => {
  const { game, settings, updateSettings, section, setSection } = useGame();
  const [nearbyTarget, setNearbyTarget] = useState<NearbyTarget>(null);
  const [activeInteract, setActiveInteract] = useState<NearbyTarget>(null);
  const [currentInterior, setCurrentInterior] = useState<BuildingInteriorDef | null>(null);
  const [spawnOverride, setSpawnOverride] = useState<{
    x: number;
    z: number;
    yaw: number;
    token: number;
  } | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuTab, setMenuTab] = useState<NavSection>('overview');
  const [mapOpen, setMapOpen] = useState(false);
  const [pointerLocked, setPointerLocked] = useState(false);

  const {
    waypoint,
    setDestination,
    clearDestination,
    discoveredIds,
    markDiscovered,
  } = useNavigationManager();

  const playerPosRef = useRef(new THREE.Vector3(-19.5, 0, -15.6));
  const playerYawRef = useRef(0);
  const pointerLockExitAtRef = useRef(0);
  const perfMetricsRef = useRef<PerfSnapshot>({
    fps: 60,
    frameTimeMs: 16.7,
    drawCalls: 0,
    triangles: 0,
    textures: 0,
    geometries: 0,
  });

  const handlePointerLockExited = useCallback(() => {
    pointerLockExitAtRef.current = performance.now();
  }, []);

  useEffect(() => {
    const managementTabs: NavSection[] = [
      'overview',
      'life',
      'skills',
      'learning',
      'finance',
      'world',
      'career',
      'history',
      'achievements',
      'settings',
      'report',
    ];
    if (menuOpen && managementTabs.includes(section)) {
      setMenuTab(section);
    }
  }, [section, menuOpen]);

  const paused = menuOpen || mapOpen || activeInteract !== null || transitioning;

  const enterBuilding = useCallback(
    (interior: BuildingInteriorDef) => {
      if (transitioning) return;
      audioService.play('stage');
      setTransitioning(true);
      setActiveInteract(null);
      markDiscovered(interior.buildingId);
      if (waypoint?.buildingId === interior.buildingId) {
        clearDestination();
      }
      window.setTimeout(() => {
        setCurrentInterior(interior);
        setSpawnOverride({
          x: interior.spawnX,
          z: interior.spawnZ,
          yaw: interior.spawnYaw,
          token: Date.now(),
        });
        window.setTimeout(() => setTransitioning(false), 180);
      }, 220);
    },
    [transitioning, markDiscovered, waypoint, clearDestination]
  );

  const exitBuilding = useCallback(
    (interior: BuildingInteriorDef) => {
      if (transitioning) return;
      audioService.play('click');
      setTransitioning(true);
      setActiveInteract(null);
      window.setTimeout(() => {
        setCurrentInterior(null);
        setSpawnOverride({
          x: interior.returnX,
          z: interior.returnZ,
          yaw: interior.returnYaw,
          token: Date.now(),
        });
        window.setTimeout(() => setTransitioning(false), 180);
      }, 220);
    },
    [transitioning]
  );

  const handleInteract = useCallback(
    (target: NearbyTarget) => {
      if (!target) return;
      if (target.kind === 'enter') {
        enterBuilding(target.data);
        return;
      }
      if (target.kind === 'exit') {
        exitBuilding(target.data);
        return;
      }
      audioService.play('event');
      setActiveInteract(target);
    },
    [enterBuilding, exitBuilding]
  );

  const handleOpenManagement = useCallback(
    (tab: NavSection) => {
      setActiveInteract(null);
      setMapOpen(false);
      setMenuTab(tab);
      setSection(tab);
      setMenuOpen(true);
    },
    [setSection]
  );

  // ESC & M shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.code === 'KeyM' && !menuOpen && !activeInteract) {
        e.preventDefault();
        setMapOpen((prev) => !prev);
        return;
      }

      if (e.code !== 'Escape') return;
      if (document.pointerLockElement) return;
      if (performance.now() - pointerLockExitAtRef.current < 160) return;

      e.preventDefault();
      if (mapOpen) {
        setMapOpen(false);
      } else if (activeInteract) {
        setActiveInteract(null);
      } else {
        setMenuOpen((prev) => {
          const next = !prev;
          if (next) setMenuTab('overview');
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeInteract, mapOpen, menuOpen]);

  // Dynamic objective guiding player across the city
  const objective = useMemo<{ text: string; target: [number, number] | null }>(() => {
    if (!game) return { text: 'Explore the city', target: null };
    if (game.completed) return { text: 'Life complete — Press ESC for Final Report', target: [0, 0] };
    if (game.attributes.energy < 25) {
      return { text: 'Low energy — Enter Player Home or Pulse Café to rest', target: [-24, -15.5] };
    }
    switch (game.stageId) {
      case 'childhood':
        return {
          text: 'Enter Horizon School or talk to Ms. Elena Hayes',
          target: [24, -16],
        };
      case 'teenage':
        return {
          text: 'Enter Horizon School, City Library, or Tech Lab',
          target: [0, -20.5],
        };
      case 'higher_ed':
        return !game.character.specialization
          ? { text: 'Enter Future College to declare your specialization', target: [25, 13.5] }
          : { text: 'Use the College Computer Lab or talk with Devon Park', target: [25, 13.5] };
      case 'early_career':
        return !game.career
          ? { text: 'Enter Corporate HQ or meet Recruiter Jordan Reyes', target: [0, 22] }
          : { text: 'Enter Corporate HQ or Tech Lab to advance your career', target: [0, 22] };
      case 'midlife':
        return {
          text: 'Enter Corporate HQ or train emerging tech inside Tech Lab',
          target: [-25, 13],
        };
      case 'later_life':
        return {
          text: 'Visit Prof. Marcus Cole or Community Plaza to shape your legacy',
          target: [0, 4.8],
        };
    }
  }, [game]);

  if (!game) return null;

  const stage = STAGE_MAP[game.stageId];

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#CFE1F2]">
      {/* FULL-SCREEN 3D WORLD (EXTERIOR CITY OR ACTIVE INTERIOR) */}
      <GameWorldCanvas
        avatarId={game.character.avatarId}
        stageId={game.stageId}
        paused={paused}
        currentInterior={currentInterior}
        spawnOverride={spawnOverride}
        waypoint={currentInterior ? null : waypoint}
        nearbyTarget={nearbyTarget}
        onNearbyChange={setNearbyTarget}
        onInteract={handleInteract}
        playerPosRef={playerPosRef}
        playerYawRef={playerYawRef}
        pointerLocked={pointerLocked}
        onPointerLockChange={setPointerLocked}
        onPointerLockExited={handlePointerLockExited}
        perfMetricsRef={perfMetricsRef}
      />

      {import.meta.env.DEV && !menuOpen && !mapOpen && (
        <DevPerformanceMonitor metricsRef={perfMetricsRef} />
      )}

      {/* Smooth Interior/Exterior Transition Fade */}
      <AnimatePresence>
        {transitioning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none fixed inset-0 z-40 bg-[#0B1120]"
          />
        )}
      </AnimatePresence>

      {/* Center Reticle while pointer-locked */}
      {pointerLocked && !paused && (
        <div className="pointer-events-none fixed left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
          <div className="relative h-5 w-5 opacity-70">
            <span className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow" />
            <span className="absolute left-0 top-1/2 h-px w-1.5 -translate-y-1/2 bg-white/80" />
            <span className="absolute right-0 top-1/2 h-px w-1.5 -translate-y-1/2 bg-white/80" />
            <span className="absolute left-1/2 top-0 h-1.5 w-px -translate-x-1/2 bg-white/80" />
            <span className="absolute bottom-0 left-1/2 h-1.5 w-px -translate-x-1/2 bg-white/80" />
          </div>
        </div>
      )}

      {/* Subtle click-to-look pill */}
      {!pointerLocked && !paused && (
        <div className="pointer-events-none fixed left-1/2 top-5 z-20 -translate-x-1/2 rounded-full border border-line-strong bg-void/80 px-3.5 py-1.5 text-[11px] font-medium text-slate-200 backdrop-blur-md">
          {currentInterior ? `Inside ${currentInterior.name} · ` : ''}
          Click 3D world to lock mouse · ESC to release cursor
        </div>
      )}

      {/* MINIMAL HUD */}
      {!menuOpen && !mapOpen && (
        <>
          {/* Top-Left: Character Name, Age & Current Location */}
          <div className="pointer-events-none fixed left-4 top-4 z-20 flex items-center gap-3 rounded-xl border border-line-strong bg-void/80 px-3.5 py-2.5 backdrop-blur-md">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-brand-blue/40 bg-brand-blue/15 font-display text-xs font-bold text-blue-300">
              {game.character.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight text-white">
                {game.character.name}
              </p>
              <p className="num mt-0.5 text-[11px] text-slate-300">
                Age {Math.floor(game.age)} · {stage.shortName} ·{' '}
                <span className="text-blue-300">
                  {currentInterior ? currentInterior.name : 'City Exterior'}
                </span>
              </p>
            </div>
          </div>

          {/* Top-Right: Energy, Balance, Audio & Menu */}
          <div className="fixed right-4 top-4 z-20 flex items-center gap-2">
            <div className="pointer-events-none flex items-center gap-3.5 rounded-xl border border-line-strong bg-void/80 px-3.5 py-2.5 backdrop-blur-md">
              <div className="flex items-center gap-2">
                <BatteryCharging className="h-3.5 w-3.5 text-teal-300" />
                <div className="w-16 sm:w-20">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-slate-400">ENG</span>
                    <span className="num font-semibold text-teal-300">
                      {game.attributes.energy}
                    </span>
                  </div>
                  <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-teal-400 transition-all duration-300"
                      style={{ width: `${game.attributes.energy}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="h-6 w-px bg-line-subtle" />

              <div className="flex items-center gap-1.5">
                <Wallet className="h-3.5 w-3.5 text-amber-300" />
                <span className="num text-xs font-semibold text-amber-200">
                  {formatCredits(game.funds)}
                </span>
              </div>
            </div>

            <button
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-line-strong bg-void/80 text-slate-300 backdrop-blur-md hover:bg-surface-hover hover:text-white"
              title={settings.soundEnabled ? 'Mute sound' : 'Enable sound'}
            >
              {settings.soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-500" />
              )}
            </button>

            <button
              onClick={() => {
                setMenuTab('overview');
                setMenuOpen(true);
              }}
              className="flex h-10 items-center gap-1.5 rounded-xl border border-line-strong bg-void/80 px-3 text-xs font-medium text-white backdrop-blur-md hover:bg-surface-hover"
            >
              <Menu className="h-4 w-4" />
              <span className="hidden sm:inline">Menu</span>
              <span className="num hidden rounded bg-white/10 px-1 py-0.5 text-[9px] text-slate-300 sm:inline">
                ESC
              </span>
            </button>
          </div>

          {/* Bottom-Left: Objective + Active Waypoint */}
          <div className="pointer-events-none fixed bottom-4 left-4 z-20 max-w-xs space-y-2">
            {waypoint && (
              <div className="rounded-xl border border-brand-blue/50 bg-void/85 px-3.5 py-2 backdrop-blur-md">
                <p className="label-caps text-[9px] text-blue-300">Waypoint Active</p>
                <p className="mt-0.5 text-xs font-semibold text-white">{waypoint.label}</p>
              </div>
            )}
            <div className="rounded-xl border border-line-strong bg-void/80 px-3.5 py-2.5 backdrop-blur-md">
              <p className="label-caps flex items-center gap-1.5 text-[10px] text-amber-300">
                <Target className="h-3 w-3" /> Current Objective
              </p>
              <p className="mt-1 text-xs leading-snug text-slate-100">{objective.text}</p>
            </div>
          </div>

          {/* Bottom-Center: Context-Sensitive Interaction Prompt */}
          <AnimatePresence>
            {nearbyTarget && !activeInteract && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.16 }}
                onClick={() => handleInteract(nearbyTarget)}
                className="fixed bottom-14 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-xl border border-brand-blue/60 bg-void/92 px-4 py-2.5 text-xs font-medium text-white shadow-panel backdrop-blur-md hover:bg-surface-hover"
              >
                <span className="num flex h-5 w-5 items-center justify-center rounded bg-brand-blue text-[11px] font-bold text-white">
                  E
                </span>
                {nearbyTarget.kind === 'enter' && (
                  <span className="inline-flex items-center gap-1.5">
                    <DoorOpen className="h-3.5 w-3.5 text-blue-300" />
                    Press E to Enter {nearbyTarget.data.name}
                  </span>
                )}
                {nearbyTarget.kind === 'exit' && (
                  <span className="inline-flex items-center gap-1.5">
                    <DoorOpen className="h-3.5 w-3.5 text-emerald-300" />
                    Press E to Exit to City
                  </span>
                )}
                {nearbyTarget.kind === 'npc' && (
                  <span>
                    Talk to {nearbyTarget.data.name} ({nearbyTarget.data.role})
                  </span>
                )}
                {nearbyTarget.kind === 'station' && <span>{nearbyTarget.data.prompt}</span>}
              </motion.button>
            )}
          </AnimatePresence>

          {/* Subtle Controls Strip */}
          <div className="pointer-events-none fixed bottom-4 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-3 rounded-lg border border-line-subtle bg-void/70 px-3 py-1 text-[10px] text-slate-300 backdrop-blur-sm lg:flex">
            <span>WASD Move</span>
            <span>·</span>
            <span>Shift Run</span>
            <span>·</span>
            <span>Space Jump</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <MousePointerClick className="h-3 w-3" />
              {pointerLocked ? 'Mouse Look' : 'Click / Drag'}
            </span>
            <span>·</span>
            <span>E Enter / Interact</span>
            <span>·</span>
            <span>M Map</span>
            <span>·</span>
            <span>ESC Menu</span>
          </div>

          {/* Bottom-Right: Clickable Interactive Minimap */}
          <div className="fixed bottom-4 right-4 z-20">
            <InteractiveMinimap
              playerPosRef={playerPosRef}
              playerYawRef={playerYawRef}
              objectivePos={objective.target}
              waypoint={waypoint}
              discoveredIds={discoveredIds}
              onExpand={() => setMapOpen(true)}
            />
          </div>
        </>
      )}

      {/* Expandable Full-Screen Interactive Map */}
      <AnimatePresence>
        {mapOpen && (
          <FullMapView
            playerPosRef={playerPosRef}
            playerYawRef={playerYawRef}
            objective={objective}
            waypoint={waypoint}
            discoveredIds={discoveredIds}
            onSetDestination={(id) => setDestination(id)}
            onClearDestination={clearDestination}
            onClose={() => setMapOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* NPC Dialogue Modal */}
      <AnimatePresence>
        {activeInteract?.kind === 'npc' && !menuOpen && !mapOpen && (
          <NPCDialogueModal
            npc={activeInteract.data}
            onClose={() => setActiveInteract(null)}
            onOpenManagement={handleOpenManagement}
          />
        )}
      </AnimatePresence>

      {/* Interior Object Interaction Modal (Only opens when interacting with a specific object INSIDE a building or Plaza marker) */}
      <AnimatePresence>
        {activeInteract?.kind === 'station' && !menuOpen && !mapOpen && (
          <StationModal
            station={activeInteract.data}
            onClose={() => setActiveInteract(null)}
            onOpenManagement={handleOpenManagement}
          />
        )}
      </AnimatePresence>

      {/* Pause & Management Menu */}
      <AnimatePresence>
        {menuOpen && (
          <ManagementMenu
            activeTab={menuTab}
            onChangeTab={(tab) => {
              setMenuTab(tab);
              setSection(tab);
            }}
            onResume={() => setMenuOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
