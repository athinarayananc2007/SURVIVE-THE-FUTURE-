import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Maximize2 } from 'lucide-react';
import { BUILDINGS, NPCS, ROAD_CORRIDORS, WORLD_HALF_SIZE } from '../../data/worldLayout';
import { ActiveWaypoint } from './NavigationManager';

interface InteractiveMinimapProps {
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  playerYawRef: React.MutableRefObject<number>;
  objectivePos?: [number, number] | null;
  waypoint: ActiveWaypoint | null;
  discoveredIds: string[];
  onExpand: () => void;
}

export const InteractiveMinimap: React.FC<InteractiveMinimapProps> = ({
  playerPosRef,
  playerYawRef,
  objectivePos,
  waypoint,
  discoveredIds,
  onExpand,
}) => {
  const playerDotRef = useRef<SVGGElement>(null);
  const routeLineRef = useRef<SVGLineElement>(null);
  const size = 148;
  const scale = size / (WORLD_HALF_SIZE * 2);

  const toMap = (x: number, z: number): [number, number] => [
    (x + WORLD_HALF_SIZE) * scale,
    (z + WORLD_HALF_SIZE) * scale,
  ];

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const [mx, my] = toMap(playerPosRef.current.x, playerPosRef.current.z);
      if (playerDotRef.current) {
        const deg = (-playerYawRef.current * 180) / Math.PI + 180;
        playerDotRef.current.setAttribute(
          'transform',
          `translate(${mx.toFixed(1)}, ${my.toFixed(1)}) rotate(${deg.toFixed(1)})`
        );
      }
      if (routeLineRef.current && waypoint) {
        const [wx, wy] = toMap(waypoint.x, waypoint.z);
        routeLineRef.current.setAttribute('x1', mx.toFixed(1));
        routeLineRef.current.setAttribute('y1', my.toFixed(1));
        routeLineRef.current.setAttribute('x2', wx.toFixed(1));
        routeLineRef.current.setAttribute('y2', wy.toFixed(1));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playerPosRef, playerYawRef, waypoint]);

  const objCoords = objectivePos ? toMap(objectivePos[0], objectivePos[1]) : null;
  const wpCoords = waypoint ? toMap(waypoint.x, waypoint.z) : null;

  return (
    <button
      type="button"
      onClick={onExpand}
      title="Open Interactive Map (M)"
      className="group relative overflow-hidden rounded-xl border border-line-strong bg-void/85 p-1.5 text-left shadow-panel backdrop-blur-md transition-colors hover:border-brand-blue/70"
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="block rounded-lg bg-[#0D1526]"
      >
        {/* Grass / City blocks */}
        <rect x={0} y={0} width={size} height={size} fill="#14231F" />

        {/* Connected Road Network matching ROAD_CORRIDORS */}
        {ROAD_CORRIDORS.map((r) => {
          const len = (r.max - r.min + r.width) * scale;
          const rw = r.width * scale;
          const start = (r.min - r.width / 2 + WORLD_HALF_SIZE) * scale;
          const center = (r.center + WORLD_HALF_SIZE) * scale - rw / 2;
          return (
            <rect
              key={r.id}
              x={r.axis === 'z' ? center : start}
              y={r.axis === 'z' ? start : center}
              width={r.axis === 'z' ? rw : len}
              height={r.axis === 'z' ? len : rw}
              fill="#273142"
            />
          );
        })}
        <circle cx={size / 2} cy={size / 2} r={13} fill="#364357" />

        {/* Buildings */}
        {BUILDINGS.map((b) => {
          const [bx, by] = toMap(b.x - b.w / 2, b.z - b.d / 2);
          const discovered = discoveredIds.includes(b.id);
          return (
            <rect
              key={b.id}
              x={bx}
              y={by}
              width={b.w * scale}
              height={b.d * scale}
              rx={1.5}
              fill={discovered ? b.accent : '#475569'}
              fillOpacity={discovered ? 0.55 : 0.42}
              stroke={discovered ? b.accent : '#94A3B8'}
              strokeOpacity={discovered ? 0.95 : 0.55}
              strokeWidth={0.9}
            />
          );
        })}

        {/* NPC dots */}
        {NPCS.map((n) => {
          const [nx, ny] = toMap(n.x, n.z);
          return (
            <circle key={n.id} cx={nx} cy={ny} r={2} fill="#E2E8F0" fillOpacity={0.85} />
          );
        })}

        {/* Dashed route to active waypoint */}
        {wpCoords && (
          <line
            ref={routeLineRef}
            stroke={waypoint!.accent}
            strokeWidth={1.6}
            strokeDasharray="3 2.5"
            strokeOpacity={0.9}
          />
        )}

        {/* Waypoint pin */}
        {wpCoords && (
          <g>
            <circle cx={wpCoords[0]} cy={wpCoords[1]} r={5.5} fill={waypoint!.accent} fillOpacity={0.28} />
            <circle cx={wpCoords[0]} cy={wpCoords[1]} r={3} fill={waypoint!.accent} stroke="#FFFFFF" strokeWidth={0.9} />
          </g>
        )}

        {/* Objective marker */}
        {objCoords && (
          <g>
            <circle cx={objCoords[0]} cy={objCoords[1]} r={4.5} fill="none" stroke="#FBBF24" strokeWidth={1.4} />
            <circle cx={objCoords[0]} cy={objCoords[1]} r={1.8} fill="#FBBF24" />
          </g>
        )}

        {/* Live player arrow */}
        <g ref={playerDotRef}>
          <polygon
            points="0,-5.5 4,4.2 0,1.9 -4,4.2"
            fill="#38BDF8"
            stroke="#FFFFFF"
            strokeWidth={0.8}
          />
        </g>
      </svg>

      {/* Expand affordance badge */}
      <div className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded bg-void/80 px-1.5 py-0.5 text-[9px] font-medium text-slate-200 backdrop-blur-sm group-hover:bg-brand-blue group-hover:text-white">
        <Maximize2 className="h-2.5 w-2.5" />
        <span>MAP</span>
      </div>
    </button>
  );
};
