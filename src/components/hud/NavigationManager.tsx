import { useCallback, useEffect, useState } from 'react';
import { BUILDING_INTERIOR_MAP } from '../../data/BuildingRegistry';

export interface ActiveWaypoint {
  buildingId: string;
  label: string;
  x: number;
  z: number;
  accent: string;
}

const DISCOVERED_KEY = 'survive_the_future_discovered_v1';

function loadDiscovered(): string[] {
  try {
    const raw = localStorage.getItem(DISCOVERED_KEY);
    if (!raw) return ['bldg_home'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : ['bldg_home'];
  } catch {
    return ['bldg_home'];
  }
}

export function useNavigationManager() {
  const [waypoint, setWaypoint] = useState<ActiveWaypoint | null>(null);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>(() => loadDiscovered());

  useEffect(() => {
    try {
      localStorage.setItem(DISCOVERED_KEY, JSON.stringify(discoveredIds));
    } catch {
      // ignore
    }
  }, [discoveredIds]);

  const markDiscovered = useCallback((buildingId: string) => {
    setDiscoveredIds((prev) => (prev.includes(buildingId) ? prev : [...prev, buildingId]));
  }, []);

  const setDestination = useCallback((buildingId: string) => {
    const b = BUILDING_INTERIOR_MAP[buildingId];
    if (!b) return;
    setWaypoint({
      buildingId: b.buildingId,
      label: b.name,
      x: b.doorX,
      z: b.doorZ,
      accent: b.accent,
    });
  }, []);

  const clearDestination = useCallback(() => {
    setWaypoint(null);
  }, []);

  return {
    waypoint,
    setDestination,
    clearDestination,
    discoveredIds,
    markDiscovered,
  };
}
