import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Compass,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  Target,
  X,
} from 'lucide-react';
import * as THREE from 'three';
import { BUILDINGS, NPCS, ROAD_CORRIDORS, WORLD_HALF_SIZE } from '../../data/worldLayout';
import { BUILDING_INTERIORS, BUILDING_INTERIOR_MAP } from '../../data/BuildingRegistry';
import { ActiveWaypoint } from './NavigationManager';

interface FullMapViewProps {
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  playerYawRef: React.MutableRefObject<number>;
  objective: { text: string; target: [number, number] | null };
  waypoint: ActiveWaypoint | null;
  discoveredIds: string[];
  onSetDestination: (buildingId: string) => void;
  onClearDestination: () => void;
  onClose: () => void;
}

const MAP_SIZE = 720;

export const FullMapView: React.FC<FullMapViewProps> = ({
  playerPosRef,
  playerYawRef,
  objective,
  waypoint,
  discoveredIds,
  onSetDestination,
  onClearDestination,
  onClose,
}) => {
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [selectedId, setSelectedId] = useState<string>(waypoint?.buildingId ?? 'bldg_home');

  const isPanningRef = useRef(false);
  const lastPtrRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pinchDistRef = useRef<number | null>(null);

  const scale = MAP_SIZE / (WORLD_HALF_SIZE * 2);
  const toMap = (x: number, z: number): [number, number] => [
    (x + WORLD_HALF_SIZE) * scale,
    (z + WORLD_HALF_SIZE) * scale,
  ];

  const px = playerPosRef.current.x;
  const pz = playerPosRef.current.z;
  const [pmx, pmy] = toMap(px, pz);
  const playerDeg = (-playerYawRef.current * 180) / Math.PI + 180;

  const selected = useMemo(
    () => BUILDING_INTERIOR_MAP[selectedId] ?? BUILDING_INTERIORS[0],
    [selectedId]
  );

  const selectedDist = Math.round(Math.hypot(selected.doorX - px, selected.doorZ - pz));
  const selectedDiscovered = discoveredIds.includes(selected.buildingId);
  const isCurrentWaypoint = waypoint?.buildingId === selected.buildingId;
  const objCoords = objective.target ? toMap(objective.target[0], objective.target[1]) : null;
  const wpCoords = waypoint ? toMap(waypoint.x, waypoint.z) : null;

  const clampZoom = (z: number) => Math.max(0.65, Math.min(3.2, z));

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setZoom((prev) => clampZoom(prev + (e.deltaY < 0 ? 0.18 : -0.18)));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isPanningRef.current = true;
    lastPtrRef.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPanningRef.current) return;
    const dx = e.clientX - lastPtrRef.current.x;
    const dy = e.clientY - lastPtrRef.current.y;
    lastPtrRef.current = { x: e.clientX, y: e.clientY };
    setPan((prev) => ({
      x: Math.max(-360, Math.min(360, prev.x + dx)),
      y: Math.max(-360, Math.min(360, prev.y + dy)),
    }));
  };

  const handlePointerUp = () => {
    isPanningRef.current = false;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (pinchDistRef.current !== null) {
        const delta = (dist - pinchDistRef.current) * 0.006;
        setZoom((prev) => clampZoom(prev + delta));
      }
      pinchDistRef.current = dist;
    }
  };

  const handleTouchEnd = () => {
    pinchDistRef.current = null;
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col bg-void/92 backdrop-blur-md"
    >
      {/* Header */}
      <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-line-subtle bg-surface/90 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Compass className="h-5 w-5 text-brand-blue" />
          <div>
            <h2 className="font-display text-base font-semibold text-white">Interactive City Map</h2>
            <p className="text-[11px] text-slate-400">
              Drag to pan · Scroll / pinch to zoom · Click any building to set a waypoint
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom((z) => clampZoom(z - 0.25))}
            className="btn-secondary p-2"
            title="Zoom out"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="num w-12 text-center text-xs text-slate-300">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((z) => clampZoom(z + 0.25))}
            className="btn-secondary p-2"
            title="Zoom in"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button onClick={resetView} className="btn-secondary p-2" title="Reset view">
            <RotateCcw className="h-4 w-4" />
          </button>
          <button onClick={onClose} className="btn-primary ml-1 px-3.5 py-2 text-xs">
            <X className="h-4 w-4" /> Close (ESC)
          </button>
        </div>
      </div>

      {/* Main Split: Interactive Map Canvas + Selected Location Inspector */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Map Viewport */}
        <div
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="relative flex flex-1 cursor-grab items-center justify-center overflow-hidden bg-[#0A111F] active:cursor-grabbing touch-none"
        >
          <div
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
            }}
          >
            <svg
              width={MAP_SIZE}
              height={MAP_SIZE}
              viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}
              className="rounded-2xl border border-line-strong bg-[#162721] shadow-2xl"
            >
              {/* Connected Road Network & Pedestrian Walkways */}
              {ROAD_CORRIDORS.map((r) => {
                const swPad = 2.6;
                const swLen = (r.max - r.min + r.width + swPad) * scale;
                const swW = (r.width + swPad) * scale;
                const swStart = (r.min - (r.width + swPad) / 2 + WORLD_HALF_SIZE) * scale;
                const swCenter = (r.center + WORLD_HALF_SIZE) * scale - swW / 2;
                const len = (r.max - r.min + r.width) * scale;
                const rw = r.width * scale;
                const start = (r.min - r.width / 2 + WORLD_HALF_SIZE) * scale;
                const center = (r.center + WORLD_HALF_SIZE) * scale - rw / 2;
                return (
                  <g key={r.id}>
                    <rect
                      x={r.axis === 'z' ? swCenter : swStart}
                      y={r.axis === 'z' ? swStart : swCenter}
                      width={r.axis === 'z' ? swW : swLen}
                      height={r.axis === 'z' ? swLen : swW}
                      fill="#4B5563"
                    />
                    <rect
                      x={r.axis === 'z' ? center : start}
                      y={r.axis === 'z' ? start : center}
                      width={r.axis === 'z' ? rw : len}
                      height={r.axis === 'z' ? len : rw}
                      fill="#2B3442"
                    />
                  </g>
                );
              })}

              {/* Pedestrian Plaza Promenades */}
              <rect
                x={(WORLD_HALF_SIZE - 31) * scale}
                y={(WORLD_HALF_SIZE + 10.3) * scale}
                width={62 * scale}
                height={4.6 * scale}
                fill="#4B5563"
                opacity={0.75}
              />
              <rect
                x={(WORLD_HALF_SIZE - 24) * scale}
                y={(WORLD_HALF_SIZE - 2.3) * scale}
                width={48 * scale}
                height={4.6 * scale}
                fill="#4B5563"
                opacity={0.75}
              />

              {/* Central Community Plaza */}
              <circle cx={MAP_SIZE / 2} cy={MAP_SIZE / 2} r={8.4 * scale} fill="#475569" />
              <circle cx={MAP_SIZE / 2} cy={MAP_SIZE / 2} r={20} fill="#3898B8" stroke="#E2E8F0" strokeWidth={2} />

              {/* Selectable Building Footprints */}
              {BUILDINGS.map((b) => {
                const [bx, by] = toMap(b.x - b.w / 2, b.z - b.d / 2);
                const bw = b.w * scale;
                const bh = b.d * scale;
                const discovered = discoveredIds.includes(b.id);
                const isSel = selectedId === b.id;
                const isWp = waypoint?.buildingId === b.id;
                return (
                  <g
                    key={b.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(b.id);
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      x={bx}
                      y={by}
                      width={bw}
                      height={bh}
                      rx={6}
                      fill={discovered ? b.accent : '#475569'}
                      fillOpacity={isSel ? 0.65 : discovered ? 0.42 : 0.34}
                      stroke={isWp ? '#FBBF24' : isSel ? '#FFFFFF' : b.accent}
                      strokeWidth={isSel || isWp ? 3 : 1.5}
                    />
                    <text
                      x={bx + bw / 2}
                      y={by + bh / 2 - 2}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={12}
                      fontWeight={700}
                    >
                      {b.signText}
                    </text>
                    <text
                      x={bx + bw / 2}
                      y={by + bh / 2 + 12}
                      textAnchor="middle"
                      fill="#CBD5E1"
                      fontSize={9}
                    >
                      {discovered ? 'Discovered' : 'Undiscovered'}
                    </text>
                  </g>
                );
              })}

              {/* NPC markers */}
              {NPCS.map((n) => {
                const [nx, ny] = toMap(n.x, n.z);
                return (
                  <g key={n.id}>
                    <circle cx={nx} cy={ny} r={5} fill={n.accentColor} stroke="#0F172A" strokeWidth={1.2} />
                    <text
                      x={nx}
                      y={ny - 8}
                      textAnchor="middle"
                      fill="#E2E8F0"
                      fontSize={8.5}
                      fontWeight={600}
                    >
                      {n.role}
                    </text>
                  </g>
                );
              })}

              {/* Route line to active waypoint */}
              {wpCoords && (
                <line
                  x1={pmx}
                  y1={pmy}
                  x2={wpCoords[0]}
                  y2={wpCoords[1]}
                  stroke={waypoint!.accent}
                  strokeWidth={3}
                  strokeDasharray="8 6"
                />
              )}

              {/* Objective indicator */}
              {objCoords && (
                <g>
                  <circle cx={objCoords[0]} cy={objCoords[1]} r={12} fill="none" stroke="#FBBF24" strokeWidth={2.5} />
                  <circle cx={objCoords[0]} cy={objCoords[1]} r={4} fill="#FBBF24" />
                </g>
              )}

              {/* Player Position & Facing Cone */}
              <g transform={`translate(${pmx}, ${pmy}) rotate(${playerDeg})`}>
                <polygon points="0,-24 -14,0 14,0" fill="#38BDF8" fillOpacity={0.2} />
                <polygon points="0,-11 8,8 0,3.5 -8,8" fill="#38BDF8" stroke="#FFFFFF" strokeWidth={1.6} />
              </g>
            </svg>
          </div>
        </div>

        {/* Right Location Inspector Panel */}
        <aside className="flex w-full shrink-0 flex-col gap-4 border-t border-line-subtle bg-surface p-5 lg:w-80 lg:border-l lg:border-t-0">
          {/* Active Objective */}
          <div className="rounded-xl border border-amber-400/30 bg-amber-400/[0.06] p-3.5">
            <p className="label-caps flex items-center gap-1.5 text-[10px] text-amber-300">
              <Target className="h-3 w-3" /> Current Mission
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-200">{objective.text}</p>
          </div>

          {/* Selected Building Card */}
          <div className="panel space-y-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="label-caps text-[10px]" style={{ color: selected.accent }}>
                  {selected.category}
                </p>
                <h3 className="mt-0.5 font-display text-lg font-semibold text-white">
                  {selected.name}
                </h3>
              </div>
              <span
                className={`badge text-[10px] ${
                  selectedDiscovered ? 'border-emerald-500/40 text-emerald-300' : 'text-slate-400'
                }`}
              >
                {selectedDiscovered && <CheckCircle2 className="h-3 w-3" />}
                {selectedDiscovered ? 'Visited' : 'New'}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-slate-400">{selected.description}</p>

            <div className="flex items-center justify-between border-t border-line-subtle pt-3 text-xs">
              <span className="text-slate-400">Distance from you</span>
              <span className="num font-semibold text-white">{selectedDist} m</span>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                onClick={() => onSetDestination(selected.buildingId)}
                className="btn-primary w-full py-2 text-xs"
              >
                <Navigation className="h-3.5 w-3.5" />
                {isCurrentWaypoint ? 'Waypoint Active' : 'Set Destination'}
              </button>
              {waypoint && (
                <button
                  onClick={onClearDestination}
                  className="btn-secondary w-full py-2 text-xs"
                >
                  Clear Waypoint
                </button>
              )}
            </div>
          </div>

          {/* Quick Location List */}
          <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto">
            <p className="label-caps mb-1.5 flex items-center gap-1.5 text-[10px]">
              <MapPin className="h-3 w-3 text-brand-blue" /> All City Locations ({discoveredIds.length}/{BUILDING_INTERIORS.length})
            </p>
            {BUILDING_INTERIORS.map((b) => {
              const dist = Math.round(Math.hypot(b.doorX - px, b.doorZ - pz));
              const active = selectedId === b.buildingId;
              return (
                <button
                  key={b.buildingId}
                  onClick={() => setSelectedId(b.buildingId)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    active
                      ? 'border-brand-blue bg-brand-blue/15 text-white'
                      : 'border-line-subtle bg-surface-card text-slate-300 hover:border-line-strong'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: b.accent }} />
                    {b.name}
                  </span>
                  <span className="num text-[10px] text-slate-400">{dist}m</span>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </motion.div>
  );
};
