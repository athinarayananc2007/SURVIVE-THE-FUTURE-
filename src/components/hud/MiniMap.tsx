import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { BUILDINGS, NPCS, WORLD_HALF_SIZE } from '../../data/worldLayout';

interface MiniMapProps {
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  playerYawRef: React.MutableRefObject<number>;
  objectivePos?: [number, number] | null;
}

export const MiniMap: React.FC<MiniMapProps> = ({
  playerPosRef,
  playerYawRef,
  objectivePos,
}) => {
  const playerDotRef = useRef<SVGGElement>(null);
  const size = 128;
  const scale = size / (WORLD_HALF_SIZE * 2);

  const toMap = (x: number, z: number): [number, number] => [
    (x + WORLD_HALF_SIZE) * scale,
    (z + WORLD_HALF_SIZE) * scale,
  ];

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      if (playerDotRef.current) {
        const [mx, my] = toMap(playerPosRef.current.x, playerPosRef.current.z);
        const deg = (-playerYawRef.current * 180) / Math.PI + 180;
        playerDotRef.current.setAttribute(
          'transform',
          `translate(${mx.toFixed(1)}, ${my.toFixed(1)}) rotate(${deg.toFixed(1)})`
        );
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playerPosRef, playerYawRef]);

  const objCoords = objectivePos ? toMap(objectivePos[0], objectivePos[1]) : null;

  return (
    <div className="pointer-events-none overflow-hidden rounded-xl border border-line-strong bg-void/75 p-1.5 backdrop-blur-md">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="block rounded-lg bg-[#0B1222]">
        {/* Roads */}
        <rect x={size / 2 - 7} y={0} width={14} height={size} fill="#182235" />
        <rect x={0} y={size / 2 - 7} width={size} height={14} fill="#182235" />
        <circle cx={size / 2} cy={size / 2} r={14} fill="#1E2B42" />

        {/* Buildings */}
        {BUILDINGS.map((b) => {
          const [bx, by] = toMap(b.x - b.w / 2, b.z - b.d / 2);
          return (
            <rect
              key={b.id}
              x={bx}
              y={by}
              width={b.w * scale}
              height={b.d * scale}
              rx={1.5}
              fill={b.accent}
              fillOpacity={0.35}
              stroke={b.accent}
              strokeOpacity={0.8}
              strokeWidth={0.8}
            />
          );
        })}

        {/* NPC Dots */}
        {NPCS.map((n) => {
          const [nx, ny] = toMap(n.x, n.z);
          return (
            <circle
              key={n.id}
              cx={nx}
              cy={ny}
              r={2}
              fill="#E2E8F0"
              fillOpacity={0.8}
            />
          );
        })}

        {/* Objective Marker */}
        {objCoords && (
          <g>
            <circle cx={objCoords[0]} cy={objCoords[1]} r={5} fill="none" stroke="#FBBF24" strokeWidth={1.5} />
            <circle cx={objCoords[0]} cy={objCoords[1]} r={2} fill="#FBBF24" />
          </g>
        )}

        {/* Player Arrow */}
        <g ref={playerDotRef}>
          <polygon points="0,-5 3.6,4 0,1.8 -3.6,4" fill="#38BDF8" stroke="#FFFFFF" strokeWidth={0.7} />
        </g>
      </svg>
    </div>
  );
};
