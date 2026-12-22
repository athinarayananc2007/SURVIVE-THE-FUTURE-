import { BUILDINGS, BoxCollider, InteractiveStationDef, StationActionKind } from './worldLayout';

export interface InteriorObjectDef {
  id: string;
  kind: StationActionKind;
  label: string;
  prompt: string;
  roomLabel: string;
  x: number;
  z: number;
  radius: number;
  color: string;
}

export interface BuildingInteriorDef {
  buildingId: string;
  name: string;
  shortName: string;
  category: string;
  description: string;
  accent: string;
  // Exterior world coordinates
  extX: number;
  extZ: number;
  doorX: number;
  doorZ: number;
  returnX: number;
  returnZ: number;
  returnYaw: number;
  // Interior room bounds (centered at 0, 0)
  halfW: number;
  halfD: number;
  wallH: number;
  floorColor: string;
  wallColor: string;
  spawnX: number;
  spawnZ: number;
  spawnYaw: number;
  exitX: number;
  exitZ: number;
  exitRadius: number;
  colliders: BoxCollider[];
  objects: InteriorObjectDef[];
}

function getExteriorDoorPos(b: (typeof BUILDINGS)[number]): {
  doorX: number;
  doorZ: number;
  returnX: number;
  returnZ: number;
  returnYaw: number;
} {
  switch (b.doorSide) {
    case 'south':
      return {
        doorX: b.x,
        doorZ: b.z + b.d / 2 + 1.5,
        returnX: b.x,
        returnZ: b.z + b.d / 2 + 2.9,
        returnYaw: 0,
      };
    case 'north':
      return {
        doorX: b.x,
        doorZ: b.z - b.d / 2 - 1.5,
        returnX: b.x,
        returnZ: b.z - b.d / 2 - 2.9,
        returnYaw: Math.PI,
      };
    case 'east':
      return {
        doorX: b.x + b.w / 2 + 1.5,
        doorZ: b.z,
        returnX: b.x + b.w / 2 + 2.9,
        returnZ: b.z,
        returnYaw: Math.PI / 2,
      };
    case 'west':
      return {
        doorX: b.x - b.w / 2 - 1.5,
        doorZ: b.z,
        returnX: b.x - b.w / 2 - 2.9,
        returnZ: b.z,
        returnYaw: -Math.PI / 2,
      };
  }
}

const DESCRIPTIONS: Record<string, { category: string; description: string }> = {
  bldg_home: {
    category: 'Residence',
    description: 'Your personal home with a living room, bedroom, kitchen, and study desk.',
  },
  bldg_college: {
    category: 'Higher Education',
    description: 'Campus hall with a classroom, library wing, computer lab, and faculty room.',
  },
  bldg_training: {
    category: 'Technology',
    description: 'Modern innovation center with workstations, learning zone, demo bay, and training room.',
  },
  bldg_office: {
    category: 'Career & Business',
    description: 'Corporate headquarters featuring reception, workspace, meeting room, and interview suite.',
  },
  bldg_shop: {
    category: 'Commerce & Finance',
    description: 'Retail market and credit counter with product shelves, checkout, and savings access.',
  },
  bldg_library: {
    category: 'Knowledge',
    description: 'Quiet civic library lined with bookshelves and sunlit reading desks.',
  },
  bldg_school: {
    category: 'Foundations',
    description: 'Horizon School featuring classroom desks, chalkboard, and competition board.',
  },
  bldg_cafe: {
    category: 'Lifestyle',
    description: 'Warm neighborhood café for coffee, energy recovery, and relaxed reflection.',
  },
};

const INTERIOR_SPECS: Record<string, Omit<BuildingInteriorDef, 'buildingId' | 'name' | 'shortName' | 'category' | 'description' | 'accent' | 'extX' | 'extZ' | 'doorX' | 'doorZ' | 'returnX' | 'returnZ' | 'returnYaw'>> = {
  bldg_home: {
    halfW: 9,
    halfD: 8,
    wallH: 3.8,
    floorColor: '#C8A986',
    wallColor: '#EFECE6',
    spawnX: 0,
    spawnZ: 5.8,
    spawnYaw: Math.PI,
    exitX: 0,
    exitZ: 7.1,
    exitRadius: 2.0,
    colliders: [
      { id: 'home_sofa', label: 'Sofa', x: -4.8, z: 2.2, w: 3.2, d: 1.2, h: 1.0 },
      { id: 'home_tv', label: 'TV Console', x: -4.8, z: 5.8, w: 2.4, d: 0.7, h: 0.9 },
      { id: 'home_bed', label: 'Bed', x: -5.4, z: -4.4, w: 2.8, d: 3.2, h: 0.9 },
      { id: 'home_kitchen', label: 'Kitchen Counter', x: 5.5, z: -5.6, w: 5.2, d: 1.3, h: 1.1 },
      { id: 'home_desk', label: 'Computer Desk', x: 5.8, z: 2.6, w: 2.4, d: 1.2, h: 0.9 },
    ],
    objects: [
      {
        id: 'int_home_bed',
        kind: 'home_bed',
        label: 'Bedroom — Rest / Wake Up',
        prompt: 'Rest & Recover Energy',
        roomLabel: 'Bedroom',
        x: -3.2,
        z: -4.0,
        radius: 2.4,
        color: '#F59E0B',
      },
      {
        id: 'int_home_pc',
        kind: 'home_computer',
        label: 'Computer Desk',
        prompt: 'Use Home Computer (Schedule & AI)',
        roomLabel: 'Study Corner',
        x: 4.0,
        z: 2.6,
        radius: 2.3,
        color: '#38BDF8',
      },
      {
        id: 'int_home_kitchen',
        kind: 'cafe_recharge',
        label: 'Kitchen — Quick Meal',
        prompt: 'Prepare a Meal & Recharge',
        roomLabel: 'Kitchen',
        x: 5.2,
        z: -3.8,
        radius: 2.2,
        color: '#34D399',
      },
    ],
  },

  bldg_college: {
    halfW: 12,
    halfD: 10,
    wallH: 4.3,
    floorColor: '#D4D6D9',
    wallColor: '#F1F2F4',
    spawnX: 0,
    spawnZ: 7.8,
    spawnYaw: Math.PI,
    exitX: 0,
    exitZ: 9.1,
    exitRadius: 2.2,
    colliders: [
      { id: 'col_podium', label: 'Podium', x: -6.2, z: -7.2, w: 2.4, d: 1.0, h: 1.2 },
      { id: 'col_desk1', label: 'Classroom Desk', x: -6.2, z: -2.8, w: 4.8, d: 1.1, h: 0.9 },
      { id: 'col_desk2', label: 'Classroom Desk', x: -6.2, z: 1.2, w: 4.8, d: 1.1, h: 0.9 },
      { id: 'col_shelf', label: 'Bookshelves', x: 9.8, z: -4.2, w: 1.2, d: 6.2, h: 2.8 },
      { id: 'col_lab_row', label: 'Computer Lab Bench', x: 5.4, z: 2.8, w: 5.0, d: 1.3, h: 1.0 },
    ],
    objects: [
      {
        id: 'int_col_class',
        kind: 'college_lecture',
        label: 'Classroom — Lectures & Major',
        prompt: 'Attend Class / Choose Specialization',
        roomLabel: 'Classroom',
        x: -6.2,
        z: -5.4,
        radius: 2.6,
        color: '#6366F1',
      },
      {
        id: 'int_col_lib',
        kind: 'library_study',
        label: 'Library Wing — Study Desk',
        prompt: 'Study & Research in Library Wing',
        roomLabel: 'Library Wing',
        x: 7.4,
        z: -4.2,
        radius: 2.5,
        color: '#2DD4BF',
      },
      {
        id: 'int_col_lab',
        kind: 'college_projects',
        label: 'Computer Lab & Hackathons',
        prompt: 'Work on Projects & Competitions',
        roomLabel: 'Computer Lab',
        x: 5.4,
        z: 1.0,
        radius: 2.5,
        color: '#A78BFA',
      },
    ],
  },

  bldg_training: {
    halfW: 11,
    halfD: 9,
    wallH: 4.2,
    floorColor: '#C8CED6',
    wallColor: '#EAEEF3',
    spawnX: 0,
    spawnZ: 6.8,
    spawnYaw: Math.PI,
    exitX: 0,
    exitZ: 8.1,
    exitRadius: 2.2,
    colliders: [
      { id: 'tl_ws1', label: 'Workstation Row', x: -5.8, z: -2.4, w: 4.6, d: 1.3, h: 1.0 },
      { id: 'tl_ws2', label: 'Workstation Row', x: -5.8, z: 2.2, w: 4.6, d: 1.3, h: 1.0 },
      { id: 'tl_demo', label: 'Demo Pedestal', x: 5.6, z: -4.4, w: 2.4, d: 2.4, h: 1.4 },
      { id: 'tl_train', label: 'Training Table', x: 5.6, z: 2.4, w: 4.4, d: 1.6, h: 0.9 },
    ],
    objects: [
      {
        id: 'int_tl_pc',
        kind: 'training_terminal',
        label: 'AI & Systems Workstations',
        prompt: 'Train Emerging Tech & Skills',
        roomLabel: 'Workstation Bay',
        x: -5.8,
        z: -0.2,
        radius: 2.6,
        color: '#7C6BF2',
      },
      {
        id: 'int_tl_demo',
        kind: 'college_projects',
        label: 'Technology Demo Area',
        prompt: 'Launch Applied Tech Projects',
        roomLabel: 'Demo Bay',
        x: 5.6,
        z: -2.1,
        radius: 2.5,
        color: '#38BDF8',
      },
      {
        id: 'int_tl_learn',
        kind: 'library_study',
        label: 'Training Room Whiteboard',
        prompt: 'Attend Focused Learning Session',
        roomLabel: 'Training Room',
        x: 5.6,
        z: 4.2,
        radius: 2.3,
        color: '#4F8EF7',
      },
    ],
  },

  bldg_office: {
    halfW: 12,
    halfD: 10,
    wallH: 4.4,
    floorColor: '#D0D4DA',
    wallColor: '#F3F4F6',
    spawnX: 0,
    spawnZ: 7.8,
    spawnYaw: Math.PI,
    exitX: 0,
    exitZ: 9.1,
    exitRadius: 2.2,
    colliders: [
      { id: 'off_rec', label: 'Reception Desk', x: 0, z: 3.4, w: 4.6, d: 1.3, h: 1.1 },
      { id: 'off_ws1', label: 'Office Desk', x: -6.4, z: -2.6, w: 4.2, d: 1.4, h: 0.95 },
      { id: 'off_meet', label: 'Meeting Table', x: 6.0, z: -3.2, w: 4.6, d: 2.2, h: 0.95 },
      { id: 'off_int', label: 'Interview Table', x: -5.8, z: -6.8, w: 2.6, d: 1.3, h: 0.95 },
    ],
    objects: [
      {
        id: 'int_off_rec',
        kind: 'office_career',
        label: 'Reception — Career Desk',
        prompt: 'Explore Career Opportunities',
        roomLabel: 'Reception',
        x: 0,
        z: 5.2,
        radius: 2.5,
        color: '#34D399',
      },
      {
        id: 'int_off_work',
        kind: 'office_work',
        label: 'Office Workspace',
        prompt: 'Attend Work & Apply for Promotion',
        roomLabel: 'Workspace',
        x: -6.4,
        z: -0.6,
        radius: 2.6,
        color: '#4F8EF7',
      },
      {
        id: 'int_off_int',
        kind: 'office_career',
        label: 'Interview Room',
        prompt: 'Interview & Switch Career Path',
        roomLabel: 'Interview Suite',
        x: -5.8,
        z: -5.0,
        radius: 2.3,
        color: '#F59E0B',
      },
      {
        id: 'int_off_meet',
        kind: 'community_bench',
        label: 'Executive Meeting Room',
        prompt: 'Review World Trends & Decisions',
        roomLabel: 'Meeting Room',
        x: 6.0,
        z: -0.9,
        radius: 2.4,
        color: '#60A5FA',
      },
    ],
  },

  bldg_shop: {
    halfW: 9,
    halfD: 7.5,
    wallH: 3.9,
    floorColor: '#DDD9D0',
    wallColor: '#F7F5F0',
    spawnX: 0,
    spawnZ: 5.4,
    spawnYaw: Math.PI,
    exitX: 0,
    exitZ: 6.6,
    exitRadius: 2.0,
    colliders: [
      { id: 'shop_counter', label: 'Checkout Counter', x: 0, z: -4.8, w: 5.6, d: 1.3, h: 1.1 },
      { id: 'shop_shelf1', label: 'Product Shelf', x: -5.2, z: -0.6, w: 1.2, d: 4.8, h: 2.1 },
      { id: 'shop_shelf2', label: 'Product Shelf', x: 5.2, z: -0.6, w: 1.2, d: 4.8, h: 2.1 },
      { id: 'shop_shelf3', label: 'Display Stand', x: -2.2, z: 0.6, w: 1.4, d: 2.2, h: 1.3 },
    ],
    objects: [
      {
        id: 'int_shop_checkout',
        kind: 'shop_finance',
        label: 'Checkout Counter & Credit Terminal',
        prompt: 'Open Credit Terminal & Savings Vault',
        roomLabel: 'Checkout',
        x: 0,
        z: -3.0,
        radius: 2.5,
        color: '#FBBF24',
      },
    ],
  },

  bldg_library: {
    halfW: 10,
    halfD: 8,
    wallH: 4.3,
    floorColor: '#C9B396',
    wallColor: '#F3EFE7',
    spawnX: 0,
    spawnZ: 5.8,
    spawnYaw: Math.PI,
    exitX: 0,
    exitZ: 7.1,
    exitRadius: 2.1,
    colliders: [
      { id: 'lib_s1', label: 'Bookshelf', x: -6.2, z: -3.8, w: 1.2, d: 5.4, h: 2.8 },
      { id: 'lib_s2', label: 'Bookshelf', x: 6.2, z: -3.8, w: 1.2, d: 5.4, h: 2.8 },
      { id: 'lib_t1', label: 'Reading Table', x: 0, z: -1.8, w: 4.6, d: 1.8, h: 0.9 },
    ],
    objects: [
      {
        id: 'int_lib_study',
        kind: 'library_study',
        label: 'Main Reading Table',
        prompt: 'Study & Build Knowledge',
        roomLabel: 'Reading Hall',
        x: 0,
        z: 0.2,
        radius: 2.7,
        color: '#2DD4BF',
      },
    ],
  },

  bldg_school: {
    halfW: 10,
    halfD: 8,
    wallH: 4.0,
    floorColor: '#D6D4CE',
    wallColor: '#F3EFE8',
    spawnX: 0,
    spawnZ: 5.8,
    spawnYaw: Math.PI,
    exitX: 0,
    exitZ: 7.1,
    exitRadius: 2.1,
    colliders: [
      { id: 'sch_d1', label: 'Student Desks', x: -3.4, z: -1.8, w: 3.6, d: 1.1, h: 0.85 },
      { id: 'sch_d2', label: 'Student Desks', x: 3.4, z: -1.8, w: 3.6, d: 1.1, h: 0.85 },
      { id: 'sch_podium', label: 'Teacher Desk', x: 0, z: -5.6, w: 2.6, d: 1.1, h: 0.95 },
    ],
    objects: [
      {
        id: 'int_sch_class',
        kind: 'school_class',
        label: 'Classroom Desk & Chalkboard',
        prompt: 'Attend School Classes',
        roomLabel: 'Classroom',
        x: 0,
        z: -3.8,
        radius: 2.6,
        color: '#38BDF8',
      },
      {
        id: 'int_sch_board',
        kind: 'school_board',
        label: 'Competition Notice Board',
        prompt: 'View School Competitions & Events',
        roomLabel: 'Notice Wall',
        x: 7.2,
        z: -1.5,
        radius: 2.3,
        color: '#FBBF24',
      },
    ],
  },

  bldg_cafe: {
    halfW: 8,
    halfD: 6.5,
    wallH: 3.8,
    floorColor: '#B89572',
    wallColor: '#F2ECE2',
    spawnX: 0,
    spawnZ: 4.5,
    spawnYaw: Math.PI,
    exitX: 0,
    exitZ: 5.6,
    exitRadius: 2.0,
    colliders: [
      { id: 'cafe_bar', label: 'Espresso Bar', x: 0, z: -4.2, w: 5.2, d: 1.2, h: 1.15 },
      { id: 'cafe_t1', label: 'Café Table', x: -4.2, z: 0.4, w: 1.4, d: 1.4, h: 0.85 },
      { id: 'cafe_t2', label: 'Café Table', x: 4.2, z: 0.4, w: 1.4, d: 1.4, h: 0.85 },
    ],
    objects: [
      {
        id: 'int_cafe_bar',
        kind: 'cafe_recharge',
        label: 'Pulse Espresso Bar',
        prompt: 'Grab Coffee & Recharge Energy',
        roomLabel: 'Counter',
        x: 0,
        z: -2.4,
        radius: 2.4,
        color: '#34D399',
      },
    ],
  },
};

export const BUILDING_INTERIORS: BuildingInteriorDef[] = BUILDINGS.map((b) => {
  const door = getExteriorDoorPos(b);
  const meta = DESCRIPTIONS[b.id] ?? { category: 'Building', description: b.label };
  const spec = INTERIOR_SPECS[b.id];
  return {
    buildingId: b.id,
    name: b.label,
    shortName: b.signText,
    category: meta.category,
    description: meta.description,
    accent: b.accent,
    extX: b.x,
    extZ: b.z,
    ...door,
    ...spec,
  };
});

export const BUILDING_INTERIOR_MAP: Record<string, BuildingInteriorDef> = Object.fromEntries(
  BUILDING_INTERIORS.map((item) => [item.buildingId, item])
);

export function resolveInteriorCollisions(
  interior: BuildingInteriorDef,
  x: number,
  z: number,
  radius = 0.52
): [number, number] {
  let rx = Math.max(-interior.halfW + radius + 0.15, Math.min(interior.halfW - radius - 0.15, x));
  let rz = Math.max(-interior.halfD + radius + 0.15, Math.min(interior.halfD - radius - 0.15, z));

  for (const box of interior.colliders) {
    const hw = box.w / 2;
    const hd = box.d / 2;
    const cx = Math.max(box.x - hw, Math.min(rx, box.x + hw));
    const cz = Math.max(box.z - hd, Math.min(rz, box.z + hd));
    const dx = rx - cx;
    const dz = rz - cz;
    const distSq = dx * dx + dz * dz;
    if (distSq < radius * radius) {
      if (distSq > 0.00001) {
        const dist = Math.sqrt(distSq);
        const push = radius - dist;
        rx += (dx / dist) * push;
        rz += (dz / dist) * push;
      } else {
        const ox = hw + radius - Math.abs(rx - box.x);
        const oz = hd + radius - Math.abs(rz - box.z);
        if (ox < oz) {
          rx = rx < box.x ? box.x - hw - radius : box.x + hw + radius;
        } else {
          rz = rz < box.z ? box.z - hd - radius : box.z + hd + radius;
        }
      }
    }
  }
  return [rx, rz];
}

export function interiorObjectToStation(
  obj: InteriorObjectDef,
  interiorName: string
): InteractiveStationDef {
  return {
    id: obj.id,
    kind: obj.kind,
    label: obj.label,
    prompt: obj.prompt,
    district: interiorName,
    x: obj.x,
    z: obj.z,
    radius: obj.radius,
    color: obj.color,
  };
}
