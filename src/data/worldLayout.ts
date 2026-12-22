import { LifeStageId } from '../types/game';

export interface BoxCollider {
  id: string;
  label: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
}

export interface RoadCorridor {
  id: string;
  axis: 'x' | 'z';
  center: number; // x if axis='z', z if axis='x'
  min: number;
  max: number;
  width: number;
}

export interface ParkedCarDef {
  id: string;
  x: number;
  z: number;
  rotationY: number;
  color: string;
}

export interface BenchDef {
  id: string;
  x: number;
  z: number;
  rotationY: number;
}

export interface TrafficSignalDef {
  id: string;
  x: number;
  z: number;
  rotationY: number;
}

export interface BuildingDef extends BoxCollider {
  type:
    | 'home'
    | 'school'
    | 'college'
    | 'library'
    | 'training'
    | 'office'
    | 'shop'
    | 'cafe';
  signText: string;
  subText: string;
  accent: string;
  wallColor: string;
  trimColor: string;
  roofColor: string;
  doorSide: 'south' | 'north' | 'east' | 'west';
  floors: number;
  hasGlassFacade?: boolean;
}

export type StationActionKind =
  | 'home_bed'
  | 'home_computer'
  | 'home_schedule'
  | 'school_class'
  | 'school_board'
  | 'college_lecture'
  | 'college_projects'
  | 'library_study'
  | 'training_terminal'
  | 'office_work'
  | 'office_career'
  | 'cafe_recharge'
  | 'shop_finance'
  | 'community_bench'
  | 'community_stage';

export interface InteractiveStationDef {
  id: string;
  kind: StationActionKind;
  label: string;
  prompt: string;
  district: string;
  x: number;
  z: number;
  radius: number;
  color: string;
  stageHint?: LifeStageId[];
}

export type NPCRole =
  | 'Teacher'
  | 'Friend'
  | 'Student'
  | 'Recruiter'
  | 'Manager'
  | 'Colleague'
  | 'Mentor';

export interface NPCDef {
  id: string;
  name: string;
  role: NPCRole;
  locationLabel: string;
  x: number;
  z: number;
  rotationY: number;
  shirtColor: string;
  pantsColor: string;
  hairColor: string;
  accentColor: string;
  greeting: string;
  personality: string;
}

export const WORLD_HALF_SIZE = 46;

export const BUILDINGS: BuildingDef[] = [
  {
    id: 'bldg_home',
    type: 'home',
    label: 'Player Home',
    signText: 'HOME',
    subText: 'Residence',
    x: -24,
    z: -22,
    w: 12,
    d: 10,
    h: 7.2,
    accent: '#F59E0B',
    wallColor: '#1E293B',
    trimColor: '#334155',
    roofColor: '#0F172A',
    doorSide: 'south',
    floors: 2,
  },
  {
    id: 'bldg_library',
    type: 'library',
    label: 'City Library',
    signText: 'LIBRARY',
    subText: 'Knowledge Archive',
    x: 0,
    z: -27,
    w: 15,
    d: 10,
    h: 8.5,
    accent: '#2DD4BF',
    wallColor: '#1A2636',
    trimColor: '#334155',
    roofColor: '#0D1524',
    doorSide: 'south',
    floors: 2,
    hasGlassFacade: true,
  },
  {
    id: 'bldg_school',
    type: 'school',
    label: 'Horizon School',
    signText: 'SCHOOL',
    subText: 'Foundations Academy',
    x: 24,
    z: -23,
    w: 14,
    d: 11,
    h: 8.0,
    accent: '#38BDF8',
    wallColor: '#1C283B',
    trimColor: '#3B4D6B',
    roofColor: '#0F172A',
    doorSide: 'south',
    floors: 2,
  },
  {
    id: 'bldg_training',
    type: 'training',
    label: 'Tech Training Center',
    signText: 'TECH LAB',
    subText: 'AI & Systems Center',
    x: -25,
    z: 20,
    w: 14,
    d: 11,
    h: 9.8,
    accent: '#7C6BF2',
    wallColor: '#161E34',
    trimColor: '#2E3C5C',
    roofColor: '#0B1020',
    doorSide: 'north',
    floors: 3,
    hasGlassFacade: true,
  },
  {
    id: 'bldg_office',
    type: 'office',
    label: 'Corporate Offices',
    signText: 'CORP HQ',
    subText: 'Careers & Ventures',
    x: 0,
    z: 29,
    w: 18,
    d: 11,
    h: 16.5,
    accent: '#4F8EF7',
    wallColor: '#141D2E',
    trimColor: '#293852',
    roofColor: '#0A0F1B',
    doorSide: 'north',
    floors: 5,
    hasGlassFacade: true,
  },
  {
    id: 'bldg_college',
    type: 'college',
    label: 'Future College',
    signText: 'COLLEGE',
    subText: 'Higher Education',
    x: 25,
    z: 21,
    w: 15,
    d: 12,
    h: 11.2,
    accent: '#6366F1',
    wallColor: '#1B253A',
    trimColor: '#314161',
    roofColor: '#0E1424',
    doorSide: 'north',
    floors: 3,
    hasGlassFacade: true,
  },
  {
    id: 'bldg_shop',
    type: 'shop',
    label: 'Shops & Credit Bank',
    signText: 'MARKET',
    subText: 'Finance & Goods',
    x: -29,
    z: -1,
    w: 9,
    d: 14,
    h: 6.8,
    accent: '#FBBF24',
    wallColor: '#1F2937',
    trimColor: '#374151',
    roofColor: '#111827',
    doorSide: 'east',
    floors: 2,
  },
  {
    id: 'bldg_cafe',
    type: 'cafe',
    label: 'Pulse Café',
    signText: 'CAFÉ',
    subText: 'Coffee & Recharge',
    x: 29,
    z: -1,
    w: 9,
    d: 12,
    h: 6.2,
    accent: '#34D399',
    wallColor: '#1E2A32',
    trimColor: '#334155',
    roofColor: '#0F172A',
    doorSide: 'west',
    floors: 1,
  },
];

/**
 * Connected real-world city road corridors (0% overlap with buildings or plaza).
 */
export const ROAD_CORRIDORS: RoadCorridor[] = [
  { id: 'road_west_ring', axis: 'z', center: -39.5, min: -42.0, max: 43.5, width: 6.8 },
  { id: 'road_east_ring', axis: 'z', center: 39.5, min: -42.0, max: 43.5, width: 6.8 },
  { id: 'road_north_ring', axis: 'x', center: -38.5, min: -42.9, max: 42.9, width: 6.8 },
  { id: 'road_south_ring', axis: 'x', center: 40.0, min: -42.9, max: 42.9, width: 6.8 },
  { id: 'road_west_ave', axis: 'z', center: -13.5, min: -38.5, max: 40.0, width: 5.6 },
  { id: 'road_east_ave', axis: 'z', center: 13.5, min: -38.5, max: 40.0, width: 5.6 },
  { id: 'road_mid_north', axis: 'x', center: -11.8, min: -39.5, max: 39.5, width: 5.2 },
];

export const PARKED_CARS: ParkedCarDef[] = [
  { id: 'pcar_1', x: -43.9, z: -20, rotationY: 0, color: '#CBD5E1' },
  { id: 'pcar_2', x: 43.9, z: 18, rotationY: Math.PI, color: '#334155' },
  { id: 'pcar_3', x: -24, z: -43.0, rotationY: Math.PI / 2, color: '#991B1B' },
  { id: 'pcar_4', x: 24, z: 44.3, rotationY: -Math.PI / 2, color: '#1E40AF' },
];

export const BENCH_DEFS: BenchDef[] = [
  { id: 'bench_1', x: -5.8, z: -3.2, rotationY: Math.PI * 0.35 },
  { id: 'bench_2', x: 5.8, z: -3.2, rotationY: -Math.PI * 0.35 },
  { id: 'bench_3', x: -5.8, z: 4.8, rotationY: Math.PI * 0.72 },
  { id: 'bench_4', x: 5.8, z: 4.8, rotationY: -Math.PI * 0.72 },
];

export const PLANTER_POSITIONS: [number, number][] = [
  [-17.2, -17.2],
  [17.2, -17.2],
  [-17.2, 11.0],
  [17.2, 11.0],
  [-10.2, 24.4],
  [10.2, 24.4],
];

export const TRAFFIC_SIGNAL_DEFS: TrafficSignalDef[] = [
  { id: 'sig_wn', x: -16.8, z: -14.9, rotationY: Math.PI * 0.25 },
  { id: 'sig_en', x: 16.8, z: -14.9, rotationY: -Math.PI * 0.25 },
  { id: 'sig_ws', x: -16.8, z: -8.7, rotationY: Math.PI * 0.75 },
  { id: 'sig_es', x: 16.8, z: -8.7, rotationY: -Math.PI * 0.75 },
];

export const TREE_POSITIONS: [number, number, number][] = [
  [-8.6, 0, -16.2],
  [8.6, 0, -16.2],
  [-9.2, 0, 12.0],
  [9.2, 0, 12.0],
  [-35.0, 0, -16.0],
  [-35.0, 0, 10.5],
  [35.0, 0, -16.0],
  [35.0, 0, 10.5],
  [-8.8, 0, -33.6],
  [8.8, 0, -33.6],
  [-9.4, 0, 35.0],
  [9.4, 0, 35.0],
  [-7.2, 0, -6.8],
  [7.2, 0, -6.8],
  [-7.2, 0, 6.8],
  [7.2, 0, 6.8],
  [-34.8, 0, -29.0],
  [34.8, 0, -29.0],
  [-34.8, 0, 29.0],
  [34.8, 0, 29.0],
];

export const LAMP_POSITIONS: [number, number][] = [
  [-9.8, -8.5],
  [9.8, -8.5],
  [-9.8, 8.5],
  [9.8, 8.5],
  [-17.2, -7.8],
  [17.2, -7.8],
  [-17.2, 7.8],
  [17.2, 7.8],
  [-10.2, -23],
  [10.2, -23],
  [-10.2, 22],
  [10.2, 22],
];

// Full static solid obstacle colliders (used by both player & vehicle physics)
export const EXTRA_COLLIDERS: BoxCollider[] = [
  { id: 'plaza_fountain', label: 'Fountain', x: 0, z: 0, w: 5.2, d: 5.2, h: 1.5 },
  ...PARKED_CARS.map((c) => {
    const isEW = Math.abs(Math.sin(c.rotationY)) > 0.7;
    return {
      id: c.id,
      label: 'Parked Car',
      x: c.x,
      z: c.z,
      w: isEW ? 4.45 : 2.05,
      d: isEW ? 2.05 : 4.45,
      h: 1.6,
    };
  }),
  ...BENCH_DEFS.map((b) => ({
    id: b.id,
    label: 'Park Bench',
    x: b.x,
    z: b.z,
    w: 1.6,
    d: 1.6,
    h: 0.9,
  })),
  ...PLANTER_POSITIONS.map(([px, pz], idx) => ({
    id: `planter_${idx}`,
    label: 'Planter',
    x: px,
    z: pz,
    w: 1.45,
    d: 1.45,
    h: 1.1,
  })),
  ...TREE_POSITIONS.map(([tx, , tz], idx) => ({
    id: `tree_${idx}`,
    label: 'Tree',
    x: tx,
    z: tz,
    w: 0.85,
    d: 0.85,
    h: 3.5,
  })),
  ...LAMP_POSITIONS.map(([lx, lz], idx) => ({
    id: `lamp_${idx}`,
    label: 'Street Lamp',
    x: lx,
    z: lz,
    w: 0.5,
    d: 0.5,
    h: 5.0,
  })),
  ...TRAFFIC_SIGNAL_DEFS.map((s) => ({
    id: s.id,
    label: 'Traffic Signal',
    x: s.x,
    z: s.z,
    w: 0.55,
    d: 0.55,
    h: 4.8,
  })),
];

export const ALL_COLLIDERS: BoxCollider[] = [
  ...BUILDINGS,
  ...EXTRA_COLLIDERS,
];

// Heavy structural colliders (used for camera wall occlusion so thin poles don't jitter camera)
export const CAMERA_OCCLUSION_COLLIDERS: BoxCollider[] = [
  ...BUILDINGS,
  { id: 'plaza_fountain', label: 'Fountain', x: 0, z: 0, w: 4.8, d: 4.8, h: 1.5 },
];

export const INTERACTIVE_STATIONS: InteractiveStationDef[] = [
  {
    id: 'st_home_bed',
    kind: 'home_bed',
    label: 'Rest / Wake Up',
    prompt: 'Rest & Recharge at Home',
    district: 'Player Home',
    x: -27,
    z: -15.3,
    radius: 2.8,
    color: '#F59E0B',
  },
  {
    id: 'st_home_pc',
    kind: 'home_computer',
    label: 'Home Computer',
    prompt: 'Use Home Computer (Schedule & AI)',
    district: 'Player Home',
    x: -21,
    z: -15.3,
    radius: 2.8,
    color: '#38BDF8',
  },
  {
    id: 'st_library_study',
    kind: 'library_study',
    label: 'Library Reading Desk',
    prompt: 'Study & Research in Library',
    district: 'City Library',
    x: 0,
    z: -20.2,
    radius: 3.1,
    color: '#2DD4BF',
  },
  {
    id: 'st_school_class',
    kind: 'school_class',
    label: 'Attend Class',
    prompt: 'Attend School Classes',
    district: 'Horizon School',
    x: 21.5,
    z: -15.6,
    radius: 2.9,
    color: '#38BDF8',
  },
  {
    id: 'st_school_board',
    kind: 'school_board',
    label: 'Competition Board',
    prompt: 'Check School Competitions & Events',
    district: 'Horizon School',
    x: 27,
    z: -15.6,
    radius: 2.7,
    color: '#FBBF24',
  },
  {
    id: 'st_training_pc',
    kind: 'training_terminal',
    label: 'Training Terminals',
    prompt: 'Train Emerging Tech & Skills',
    district: 'Tech Training Center',
    x: -25,
    z: 12.6,
    radius: 3.3,
    color: '#7C6BF2',
  },
  {
    id: 'st_office_work',
    kind: 'office_work',
    label: 'Work & Assignments',
    prompt: 'Attend Work / Career Actions',
    district: 'Corporate Offices',
    x: -3.5,
    z: 21.6,
    radius: 3.0,
    color: '#4F8EF7',
  },
  {
    id: 'st_office_career',
    kind: 'office_career',
    label: 'Career Portal',
    prompt: 'Explore Career Opportunities',
    district: 'Corporate Offices',
    x: 3.5,
    z: 21.6,
    radius: 3.0,
    color: '#34D399',
  },
  {
    id: 'st_college_lecture',
    kind: 'college_lecture',
    label: 'Lecture Hall',
    prompt: 'Attend College / Choose Major',
    district: 'Future College',
    x: 22,
    z: 13.1,
    radius: 3.0,
    color: '#6366F1',
  },
  {
    id: 'st_college_proj',
    kind: 'college_projects',
    label: 'Lab & Competitions',
    prompt: 'Complete Projects & Hackathons',
    district: 'Future College',
    x: 28,
    z: 13.1,
    radius: 3.0,
    color: '#A78BFA',
  },
  {
    id: 'st_shop_finance',
    kind: 'shop_finance',
    label: 'Credit Terminal & Shop',
    prompt: 'Manage Finances & Savings Vault',
    district: 'Shops & Market',
    x: -22.8,
    z: -1,
    radius: 3.0,
    color: '#FBBF24',
  },
  {
    id: 'st_cafe_recharge',
    kind: 'cafe_recharge',
    label: 'Pulse Café Counter',
    prompt: 'Grab Coffee & Recover Energy',
    district: 'Pulse Café',
    x: 22.8,
    z: -1,
    radius: 3.0,
    color: '#34D399',
  },
  {
    id: 'st_plaza_bench',
    kind: 'community_bench',
    label: 'Community Plaza',
    prompt: 'Reflect & Check World Evolution',
    district: 'Community Plaza',
    x: 0,
    z: 4.8,
    radius: 2.8,
    color: '#4F8EF7',
  },
];

export const NPCS: NPCDef[] = [
  {
    id: 'npc_teacher',
    name: 'Ms. Elena Hayes',
    role: 'Teacher',
    locationLabel: 'Horizon School',
    x: 18.2,
    z: -15.6,
    rotationY: -0.4,
    shirtColor: '#0EA5E9',
    pantsColor: '#1E293B',
    hairColor: '#3B2F2F',
    accentColor: '#38BDF8',
    greeting: 'Curiosity beats memorization every time. Ready to challenge yourself today?',
    personality: 'Encouraging, observant, focused on foundational habits.',
  },
  {
    id: 'npc_friend',
    name: 'Maya Lin',
    role: 'Friend',
    locationLabel: 'Community Plaza',
    x: -4.2,
    z: 3.2,
    rotationY: 0.7,
    shirtColor: '#10B981',
    pantsColor: '#1F2937',
    hairColor: '#1E1B24',
    accentColor: '#34D399',
    greeting: 'Hey! The city feels like it shifts every year. What is our next move?',
    personality: 'Optimistic, energetic, always spotting new opportunities.',
  },
  {
    id: 'npc_mentor',
    name: 'Prof. Marcus Cole',
    role: 'Mentor',
    locationLabel: 'City Library',
    x: -4.5,
    z: -19.8,
    rotationY: 0.35,
    shirtColor: '#14B8A6',
    pantsColor: '#0F172A',
    hairColor: '#94A3B8',
    accentColor: '#2DD4BF',
    greeting: 'Tools expire fast. Judgment, learning speed, and discipline compound forever.',
    personality: 'Calm, wise, frames trade-offs clearly.',
  },
  {
    id: 'npc_trainer',
    name: 'Priya Nair',
    role: 'Mentor',
    locationLabel: 'Tech Training Center',
    x: -19.2,
    z: 12.6,
    rotationY: 0.6,
    shirtColor: '#8B5CF6',
    pantsColor: '#1E293B',
    hairColor: '#171717',
    accentColor: '#A78BFA',
    greeting: 'New tech waves reward builders who experiment early. Ready for a lab sprint?',
    personality: 'Sharp, hands-on, passionate about applied AI and engineering.',
  },
  {
    id: 'npc_student',
    name: 'Devon Park',
    role: 'Student',
    locationLabel: 'Future College',
    x: 18.2,
    z: 13.0,
    rotationY: -0.6,
    shirtColor: '#6366F1',
    pantsColor: '#1E293B',
    hairColor: '#27272A',
    accentColor: '#818CF8',
    greeting: 'Our hackathon team needs someone sharp before the deadline. Interested?',
    personality: 'Collaborative, ambitious, thrives under deadlines.',
  },
  {
    id: 'npc_recruiter',
    name: 'Jordan Reyes',
    role: 'Recruiter',
    locationLabel: 'Market Avenue',
    x: -19.2,
    z: -4.2,
    rotationY: 1.2,
    shirtColor: '#F59E0B',
    pantsColor: '#111827',
    hairColor: '#3F2E21',
    accentColor: '#FBBF24',
    greeting: 'Teams aren’t just hiring diplomas anymore—they’re hiring adaptable proof of work.',
    personality: 'Direct, plugged into market trends and hiring signals.',
  },
  {
    id: 'npc_manager',
    name: 'Sarah Kim',
    role: 'Manager',
    locationLabel: 'Corporate Offices',
    x: 7.4,
    z: 21.4,
    rotationY: -0.5,
    shirtColor: '#3B82F6',
    pantsColor: '#0F172A',
    hairColor: '#18181B',
    accentColor: '#60A5FA',
    greeting: 'Strong execution stands out fast here. Looking for a promotion or new assignment?',
    personality: 'Decisive, pragmatic, values calm ownership.',
  },
  {
    id: 'npc_colleague',
    name: 'Leo Vance',
    role: 'Colleague',
    locationLabel: 'Corporate Courtyard',
    x: -7.5,
    z: 21.4,
    rotationY: 0.45,
    shirtColor: '#64748B',
    pantsColor: '#1E293B',
    hairColor: '#4A3728',
    accentColor: '#94A3B8',
    greeting: 'Did you hear about the automation rollout? Let’s figure out our game plan.',
    personality: 'Thoughtful teammate, always watching industry rumors.',
  },
];

export const SPAWN_POSITION: [number, number, number] = [-19.5, 0, -15.6];

/**
 * Checks whether an XZ coordinate sits inside any designated asphalt road corridor.
 */
export function isPointOnRoad(x: number, z: number, margin = 0): boolean {
  for (const r of ROAD_CORRIDORS) {
    const hw = r.width / 2 - margin;
    if (r.axis === 'z') {
      if (Math.abs(x - r.center) <= hw && z >= r.min - hw && z <= r.max + hw) return true;
    } else {
      if (Math.abs(z - r.center) <= hw && x >= r.min - hw && x <= r.max + hw) return true;
    }
  }
  return false;
}

/**
 * Resolves circle vs AABB collision for player movement cleanly on XZ plane.
 */
export function resolveWorldCollisions(x: number, z: number, radius = 0.55): [number, number] {
  let rx = Math.max(-WORLD_HALF_SIZE + radius, Math.min(WORLD_HALF_SIZE - radius, x));
  let rz = Math.max(-WORLD_HALF_SIZE + radius, Math.min(WORLD_HALF_SIZE - radius, z));

  for (const box of ALL_COLLIDERS) {
    const halfW = box.w / 2;
    const halfD = box.d / 2;
    const closestX = Math.max(box.x - halfW, Math.min(rx, box.x + halfW));
    const closestZ = Math.max(box.z - halfD, Math.min(rz, box.z + halfD));

    const dx = rx - closestX;
    const dz = rz - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < radius * radius) {
      if (distSq > 0.00001) {
        const dist = Math.sqrt(distSq);
        const push = radius - dist;
        rx += (dx / dist) * push;
        rz += (dz / dist) * push;
      } else {
        const overlapX = halfW + radius - Math.abs(rx - box.x);
        const overlapZ = halfD + radius - Math.abs(rz - box.z);
        if (overlapX < overlapZ) {
          rx = rx < box.x ? box.x - halfW - radius : box.x + halfW + radius;
        } else {
          rz = rz < box.z ? box.z - halfD - radius : box.z + halfD + radius;
        }
      }
    }
  }

  return [rx, rz];
}

/**
 * Checks the segment from camera pivot (player shoulder) to desired camera position
 * against solid building/fountain AABBs using a slab intersection test.
 */
export function resolveCameraOcclusion(
  pivotX: number,
  pivotY: number,
  pivotZ: number,
  camX: number,
  camY: number,
  camZ: number,
  margin = 0.42
): [number, number, number] {
  const dx = camX - pivotX;
  const dy = camY - pivotY;
  const dz = camZ - pivotZ;

  let closestT = 1.0;

  for (const box of CAMERA_OCCLUSION_COLLIDERS) {
    const minX = box.x - box.w / 2 - margin;
    const maxX = box.x + box.w / 2 + margin;
    const minY = -0.2;
    const maxY = box.h + 0.35;
    const minZ = box.z - box.d / 2 - margin;
    const maxZ = box.z + box.d / 2 + margin;

    let tMin = 0;
    let tMax = closestT;

    if (Math.abs(dx) < 1e-6) {
      if (pivotX < minX || pivotX > maxX) continue;
    } else {
      const invD = 1 / dx;
      let t1 = (minX - pivotX) * invD;
      let t2 = (maxX - pivotX) * invD;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) continue;
    }

    if (Math.abs(dy) < 1e-6) {
      if (pivotY < minY || pivotY > maxY) continue;
    } else {
      const invD = 1 / dy;
      let t1 = (minY - pivotY) * invD;
      let t2 = (maxY - pivotY) * invD;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) continue;
    }

    if (Math.abs(dz) < 1e-6) {
      if (pivotZ < minZ || pivotZ > maxZ) continue;
    } else {
      const invD = 1 / dz;
      let t1 = (minZ - pivotZ) * invD;
      let t2 = (maxZ - pivotZ) * invD;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) continue;
    }

    if (tMin > 0 && tMin < closestT) {
      closestT = Math.max(0.16, tMin - 0.02);
    }
  }

  let outX = pivotX + dx * closestT;
  let outY = pivotY + dy * closestT;
  let outZ = pivotZ + dz * closestT;
  if (outY < 0.55) outY = 0.55;

  const bound = WORLD_HALF_SIZE - 0.6;
  outX = Math.max(-bound, Math.min(bound, outX));
  outZ = Math.max(-bound, Math.min(bound, outZ));

  return [outX, outY, outZ];
}
