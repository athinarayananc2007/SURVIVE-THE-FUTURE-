import { ALL_COLLIDERS, isPointOnRoad } from '../data/worldLayout';

export interface RoadWaypoint {
  x: number;
  z: number;
}

export interface VehicleState {
  id: string;
  color: string;
  route: RoadWaypoint[];
  targetIdx: number;
  x: number;
  z: number;
  yaw: number;
  speed: number;
  maxSpeed: number;
  stoppedReason: 'none' | 'signal' | 'vehicle' | 'player' | 'obstacle';
}

export interface TrafficSignalPhase {
  nsGreen: boolean;
  ewGreen: boolean;
  nsYellow: boolean;
  ewYellow: boolean;
}

const LANE_OFFSET = 1.35;
const CAR_HALF_LEN = 2.2;
const CAR_HALF_W = 1.0;

// Shared right-hand-drive closed loops strictly along verified asphalt corridors
const OUTER_LOOP_CW: RoadWaypoint[] = [
  { x: -39.5, z: -38.5 },
  { x: 39.5, z: -38.5 },
  { x: 39.5, z: 40.0 },
  { x: -39.5, z: 40.0 },
];

const WEST_BLOCK_CCW: RoadWaypoint[] = [
  { x: -13.5, z: -38.5 },
  { x: -39.5, z: -38.5 },
  { x: -39.5, z: -11.8 },
  { x: -13.5, z: -11.8 },
];

const EAST_BLOCK_CW: RoadWaypoint[] = [
  { x: 13.5, z: -11.8 },
  { x: 39.5, z: -11.8 },
  { x: 39.5, z: 40.0 },
  { x: 13.5, z: 40.0 },
];

const MID_FIGURE_LOOP: RoadWaypoint[] = [
  { x: -13.5, z: -11.8 },
  { x: 13.5, z: -11.8 },
  { x: 13.5, z: 40.0 },
  { x: -13.5, z: 40.0 },
];

function computeSegmentLaneTarget(
  from: RoadWaypoint,
  to: RoadWaypoint
): { tx: number; tz: number; dirX: number; dirZ: number } {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const len = Math.hypot(dx, dz) || 1;
  const dirX = dx / len;
  const dirZ = dz / len;
  // Right-hand side vector in XZ (forward=(dirX,dirZ) -> right=(-dirZ, dirX))
  const rightX = -dirZ;
  const rightZ = dirX;
  return {
    tx: to.x + rightX * LANE_OFFSET,
    tz: to.z + rightZ * LANE_OFFSET,
    dirX,
    dirZ,
  };
}

function makeVehicle(
  id: string,
  color: string,
  route: RoadWaypoint[],
  startSegIdx: number,
  progressAlongSeg: number,
  maxSpeed: number
): VehicleState {
  const from = route[startSegIdx % route.length];
  const to = route[(startSegIdx + 1) % route.length];
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const len = Math.hypot(dx, dz) || 1;
  const dirX = dx / len;
  const dirZ = dz / len;
  const rightX = -dirZ;
  const rightZ = dirX;

  return {
    id,
    color,
    route,
    targetIdx: (startSegIdx + 1) % route.length,
    x: from.x + dx * progressAlongSeg + rightX * LANE_OFFSET,
    z: from.z + dz * progressAlongSeg + rightZ * LANE_OFFSET,
    yaw: Math.atan2(dirX, dirZ),
    speed: maxSpeed * 0.6,
    maxSpeed,
    stoppedReason: 'none',
  };
}

export function createInitialVehicles(): VehicleState[] {
  return [
    makeVehicle('car_1', '#E2E8F0', OUTER_LOOP_CW, 0, 0.28, 7.6),
    makeVehicle('car_2', '#475569', OUTER_LOOP_CW, 2, 0.35, 7.2),
    makeVehicle('car_3', '#1E3A5F', WEST_BLOCK_CCW, 1, 0.45, 6.8),
    makeVehicle('car_4', '#991B1B', EAST_BLOCK_CW, 1, 0.4, 7.0),
    makeVehicle('car_5', '#64748B', MID_FIGURE_LOOP, 0, 0.5, 6.6),
    makeVehicle('car_6', '#0F766E', MID_FIGURE_LOOP, 2, 0.48, 6.8),
  ];
}

export function getTrafficSignalPhase(elapsedSeconds: number): TrafficSignalPhase {
  const cycle = elapsedSeconds % 14;
  if (cycle < 5.5) return { nsGreen: true, ewGreen: false, nsYellow: false, ewYellow: false };
  if (cycle < 7.0) return { nsGreen: false, ewGreen: false, nsYellow: true, ewYellow: false };
  if (cycle < 12.5) return { nsGreen: false, ewGreen: true, nsYellow: false, ewYellow: false };
  return { nsGreen: false, ewGreen: false, nsYellow: false, ewYellow: true };
}

function normalizeAngleDiff(target: number, current: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

const SIGNALIZED_INTERSECTIONS = [
  { x: -13.5, z: -11.8 },
  { x: 13.5, z: -11.8 },
];

/**
 * Steps all autonomous vehicles in place with zero object allocations.
 * Enforces road lanes, traffic signals, vehicle-to-vehicle spacing,
 * player braking, and solid building/obstacle AABB collision safety.
 */
export function stepVehicles(
  vehicles: VehicleState[],
  rawDelta: number,
  elapsedSeconds: number,
  playerX: number,
  playerZ: number
): void {
  const dt = Math.min(rawDelta, 0.05);
  if (dt <= 0) return;

  const phase = getTrafficSignalPhase(elapsedSeconds);

  for (let i = 0; i < vehicles.length; i++) {
    const v = vehicles[i];
    const prevIdx = (v.targetIdx - 1 + v.route.length) % v.route.length;
    const fromWp = v.route[prevIdx];
    const toWp = v.route[v.targetIdx];

    const seg = computeSegmentLaneTarget(fromWp, toWp);
    const toTargetX = seg.tx - v.x;
    const toTargetZ = seg.tz - v.z;
    const distToTarget = Math.hypot(toTargetX, toTargetZ);

    // Advance to next road waypoint cleanly before corner overshoot
    if (distToTarget < 1.65) {
      v.targetIdx = (v.targetIdx + 1) % v.route.length;
    }

    const fwdX = Math.sin(v.yaw);
    const fwdZ = Math.cos(v.yaw);

    // Desired speed with corner slow-down
    let desiredSpeed = distToTarget < 4.5 ? Math.min(v.maxSpeed, 4.8) : v.maxSpeed;
    v.stoppedReason = 'none';

    // 1. Traffic signal check at signalized intersections
    for (let s = 0; s < SIGNALIZED_INTERSECTIONS.length; s++) {
      const sig = SIGNALIZED_INTERSECTIONS[s];
      const dx = sig.x - v.x;
      const dz = sig.z - v.z;
      const along = dx * fwdX + dz * fwdZ;
      const lateral = Math.abs(-dx * fwdZ + dz * fwdX);
      if (along > 3.6 && along < 8.4 && lateral < 3.2) {
        const travelingNS = Math.abs(fwdZ) > Math.abs(fwdX);
        const canGo = travelingNS ? phase.nsGreen : phase.ewGreen;
        if (!canGo) {
          desiredSpeed = 0;
          v.stoppedReason = 'signal';
          break;
        }
      }
    }

    // 2. Vehicle-to-vehicle forward spacing & cross-traffic yield
    for (let j = 0; j < vehicles.length; j++) {
      if (i === j) continue;
      const other = vehicles[j];
      const dx = other.x - v.x;
      const dz = other.z - v.z;
      const distSq = dx * dx + dz * dz;
      if (distSq > 90) continue; // > 9.5m away, skip quickly

      const dist = Math.sqrt(distSq);
      const along = dx * fwdX + dz * fwdZ;
      const lateral = Math.abs(-dx * fwdZ + dz * fwdX);

      // Ahead in same lane or converging right in front
      if (along > 0 && along < 8.0 && lateral < 2.25) {
        if (along < 5.6) {
          desiredSpeed = 0;
          v.stoppedReason = 'vehicle';
          break;
        }
        desiredSpeed = Math.min(desiredSpeed, Math.max(1.2, other.speed * 0.8));
        v.stoppedReason = 'vehicle';
      } else if (dist < 3.6 && along > -0.5) {
        desiredSpeed = 0;
        v.stoppedReason = 'vehicle';
        break;
      }
    }

    // 3. Player safety brake (prevent running over player)
    {
      const pdx = playerX - v.x;
      const pdz = playerZ - v.z;
      const pAlong = pdx * fwdX + pdz * fwdZ;
      const pLat = Math.abs(-pdx * fwdZ + pdz * fwdX);
      if (pAlong > 0.5 && pAlong < 6.2 && pLat < 1.85) {
        desiredSpeed = 0;
        v.stoppedReason = 'player';
      }
    }

    // 4. Static obstacle forward sensor check (buildings / parked cars / poles)
    if (desiredSpeed > 0) {
      const lookX = v.x + fwdX * 3.1;
      const lookZ = v.z + fwdZ * 3.1;
      for (let c = 0; c < ALL_COLLIDERS.length; c++) {
        const box = ALL_COLLIDERS[c];
        if (
          Math.abs(lookX - box.x) < box.w / 2 + 1.05 &&
          Math.abs(lookZ - box.z) < box.d / 2 + 1.05
        ) {
          desiredSpeed = 0;
          v.stoppedReason = 'obstacle';
          break;
        }
      }
    }

    // Frame-rate-independent acceleration / braking
    const accelRate = desiredSpeed < v.speed ? 8.5 : 3.8;
    v.speed += (desiredSpeed - v.speed) * Math.min(1, dt * accelRate);
    if (v.speed < 0.04 && desiredSpeed === 0) v.speed = 0;

    // Smooth steering toward lane target
    const desiredYaw = Math.atan2(toTargetX, toTargetZ);
    const yawDiff = normalizeAngleDiff(desiredYaw, v.yaw);
    v.yaw += yawDiff * Math.min(1, dt * 6.2);

    const step = v.speed * dt;
    if (step > 0) {
      const nextX = v.x + Math.sin(v.yaw) * step;
      const nextZ = v.z + Math.cos(v.yaw) * step;

      // Hard safety guard: never allow moving inside solid colliders or off-road
      let blocked = false;
      for (let c = 0; c < ALL_COLLIDERS.length; c++) {
        const box = ALL_COLLIDERS[c];
        if (
          Math.abs(nextX - box.x) < box.w / 2 + CAR_HALF_W &&
          Math.abs(nextZ - box.z) < box.d / 2 + CAR_HALF_W
        ) {
          blocked = true;
          break;
        }
      }

      if (!blocked && isPointOnRoad(nextX, nextZ, 0.25)) {
        v.x = nextX;
        v.z = nextZ;
      } else {
        v.speed = 0;
        v.stoppedReason = 'obstacle';
      }
    }
  }
}

/**
 * Resolves player collision against active moving AI vehicles so the player
 * cannot walk through moving cars.
 */
export function resolveDynamicVehicleCollisions(
  vehicles: VehicleState[],
  px: number,
  pz: number,
  playerRadius = 0.55
): [number, number] {
  let rx = px;
  let rz = pz;
  for (let i = 0; i < vehicles.length; i++) {
    const v = vehicles[i];
    const cos = Math.cos(-v.yaw);
    const sin = Math.sin(-v.yaw);
    const dx = rx - v.x;
    const dz = rz - v.z;
    // Transform into vehicle local space
    const lx = dx * cos - dz * sin;
    const lz = dx * sin + dz * cos;

    const closestX = Math.max(-CAR_HALF_W, Math.min(CAR_HALF_W, lx));
    const closestZ = Math.max(-CAR_HALF_LEN, Math.min(CAR_HALF_LEN, lz));
    const ex = lx - closestX;
    const ez = lz - closestZ;
    const dSq = ex * ex + ez * ez;

    if (dSq < playerRadius * playerRadius) {
      let plx = lx;
      let plz = lz;
      if (dSq > 0.00001) {
        const dist = Math.sqrt(dSq);
        const push = playerRadius - dist;
        plx = lx + (ex / dist) * push;
        plz = lz + (ez / dist) * push;
      } else {
        const ox = CAR_HALF_W + playerRadius - Math.abs(lx);
        const oz = CAR_HALF_LEN + playerRadius - Math.abs(lz);
        if (ox < oz) {
          plx = lx < 0 ? -(CAR_HALF_W + playerRadius) : CAR_HALF_W + playerRadius;
        } else {
          plz = lz < 0 ? -(CAR_HALF_LEN + playerRadius) : CAR_HALF_LEN + playerRadius;
        }
      }
      // Rotate back to world space
      const invCos = Math.cos(v.yaw);
      const invSin = Math.sin(v.yaw);
      rx = v.x + (plx * invCos - plz * invSin);
      rz = v.z + (plx * invSin + plz * invCos);
    }
  }
  return [rx, rz];
}
