import React, { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';

export interface PerfSnapshot {
  fps: number;
  frameTimeMs: number;
  drawCalls: number;
  triangles: number;
  textures: number;
  geometries: number;
}

/**
 * Lightweight R3F probe that samples WebGL render metrics at 4Hz into a ref
 * so zero React re-renders happen on frame ticks.
 */
export const PerfProbe: React.FC<{
  metricsRef: React.MutableRefObject<PerfSnapshot>;
}> = ({ metricsRef }) => {
  const { gl } = useThree();
  const framesRef = useRef(0);
  const accumTimeRef = useRef(0);

  useFrame((_, rawDelta) => {
    framesRef.current += 1;
    accumTimeRef.current += rawDelta;

    if (accumTimeRef.current >= 0.35) {
      const fps = Math.round(framesRef.current / accumTimeRef.current);
      const frameTimeMs = Number(((accumTimeRef.current / framesRef.current) * 1000).toFixed(1));
      metricsRef.current = {
        fps,
        frameTimeMs,
        drawCalls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        textures: gl.info.memory.textures,
        geometries: gl.info.memory.geometries,
      };
      framesRef.current = 0;
      accumTimeRef.current = 0;
    }
  });

  return null;
};

/**
 * Development-only performance telemetry overlay (F3 toggles visibility; hidden in production builds).
 */
export const DevPerformanceMonitor: React.FC<{
  metricsRef: React.MutableRefObject<PerfSnapshot>;
}> = ({ metricsRef }) => {
  const [visible, setVisible] = useState(true);
  const [snap, setSnap] = useState<PerfSnapshot>(metricsRef.current);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'F3') {
        e.preventDefault();
        setVisible((v) => !v);
      }
    };
    const timer = window.setInterval(() => {
      setSnap({ ...metricsRef.current });
    }, 350);
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [metricsRef]);

  if (!import.meta.env.DEV || !visible) return null;

  const fpsColor =
    snap.fps >= 50 ? 'text-emerald-300' : snap.fps >= 30 ? 'text-amber-300' : 'text-rose-400';

  return (
    <div className="pointer-events-none fixed left-4 top-20 z-30 rounded-xl border border-slate-600/40 bg-void/85 px-3 py-2 font-mono text-[10px] text-slate-300 backdrop-blur-md">
      <div className="mb-1 flex items-center justify-between gap-4 border-b border-white/10 pb-1">
        <span className="font-semibold uppercase tracking-wider text-blue-300">DEV PERF (F3)</span>
        <span className={`font-bold ${fpsColor}`}>{snap.fps} FPS</span>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 tabular-nums">
        <span>Frame: {snap.frameTimeMs} ms</span>
        <span>Calls: {snap.drawCalls}</span>
        <span>Tris: {(snap.triangles / 1000).toFixed(1)}k</span>
        <span>Assets: {snap.textures}T / {snap.geometries}G</span>
      </div>
    </div>
  );
};
