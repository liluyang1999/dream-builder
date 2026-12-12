import type { ForestCheckpointId, LightSeedId, MemoryFragmentId } from './gameProgress';
import type { CircleObstacle, CollisionWorld, RectObstacle, Vec2 } from './playerMotion';

interface VisualSpec {
  visual: 'ancient-tree' | 'boulder' | 'fallen-log' | 'ruin-wall';
  height: number;
}

export type ForestObstacle = (CircleObstacle | RectObstacle) & VisualSpec;

export interface ForestPath {
  id: string;
  from: Vec2;
  to: Vec2;
  width: number;
  tone: 'moss' | 'creek';
}

export interface LightSeedPlacement {
  id: LightSeedId;
  position: Vec2;
  label: string;
}

export interface CheckpointPlacement {
  id: ForestCheckpointId;
  position: Vec2;
  label: string;
}

export interface MemoryFragmentPlacement {
  id: MemoryFragmentId;
  position: Vec2;
  label: string;
  title: string;
  passages: readonly string[];
}

export const FOREST_CHECKPOINTS = {
  spawn: { x: 0, z: 6.2 },
  treeClearing: { x: 0, z: 2.1 },
  mushroomSlope: { x: -25, z: 7 },
  creek: { x: 9, z: -26 },
  ruinGate: { x: 6.8, z: 3.2 },
} as const satisfies Record<ForestCheckpointId, Vec2>;

export const FOREST_OBSTACLES: readonly ForestObstacle[] = [
  {
    id: 'ancient-tree',
    kind: 'circle',
    center: { x: 0, z: 0 },
    radius: 0.72,
    visual: 'ancient-tree',
    height: 6,
  },
  {
    id: 'west-boulder',
    kind: 'circle',
    center: { x: -3.7, z: 3.1 },
    radius: 0.82,
    visual: 'boulder',
    height: 1.23,
  },
  {
    id: 'creek-boulder',
    kind: 'circle',
    center: { x: 4.6, z: -4.5 },
    radius: 0.66,
    visual: 'boulder',
    height: 0.99,
  },
  {
    id: 'fallen-log',
    kind: 'rect',
    minX: -4.8,
    maxX: -1.7,
    minZ: -2.5,
    maxZ: -1.95,
    visual: 'fallen-log',
    height: 0.48,
  },
  {
    id: 'ruin-wall-long',
    kind: 'rect',
    minX: 5.55,
    maxX: 5.95,
    minZ: -0.9,
    maxZ: 2.25,
    visual: 'ruin-wall',
    height: 1.55,
  },
  {
    id: 'ruin-wall-short',
    kind: 'rect',
    minX: 5.95,
    maxX: 8.1,
    minZ: 1.85,
    maxZ: 2.25,
    visual: 'ruin-wall',
    height: 1.2,
  },
];

const homeGlow = { x: -1.6, z: 4.1 };
const mossEcho = { x: 15, z: -10 };
const ford = { x: 2.8, z: -6.2 };
const mushroomBend = { x: -6.2, z: 1.8 };
const eastFork = { x: 13, z: 4 };
const { spawn, treeClearing, mushroomSlope, creek, ruinGate } = FOREST_CHECKPOINTS;

function trail(
  id: string,
  points: [Vec2, Vec2, ...Vec2[]],
  width = 1.35,
  tone: ForestPath['tone'] = 'moss',
): ForestPath[] {
  let from = points[0];
  return points.slice(1).map((to, index) => {
    const segment = { id: `${id}-${index}`, from, to, width, tone };
    from = to;
    return segment;
  });
}

// Shared junctions form a connected graph for both the path meshes and the guide.
export const FOREST_PATHS: readonly ForestPath[] = [
  ...trail('home', [spawn, homeGlow, treeClearing]),
  ...trail('mushroom', [
    treeClearing,
    { x: -3.7, z: 1.1 },
    mushroomBend,
    { x: -15, z: 6 },
    mushroomSlope,
  ]),
  ...trail('brook', [treeClearing, { x: 2.1, z: 0 }, ford, { x: 1, z: -15 }, creek], 1.1, 'creek'),
  ...trail('ruin', [treeClearing, { x: 4.4, z: 3.7 }, ruinGate, eastFork]),
  ...trail('north', [
    mushroomSlope,
    { x: -30, z: -9 },
    { x: -20, z: -25 },
    { x: -6, z: -30 },
    creek,
  ]),
  ...trail('echo', [creek, mossEcho, eastFork]),
  ...trail('south', [
    mushroomSlope,
    { x: -19, z: 23 },
    { x: -3, z: 30 },
    { x: 19, z: 24 },
    { x: 29, z: 9 },
    eastFork,
  ]),
];

export const FOREST_HALF_SIZE = 40;

export function distanceToTrail(x: number, z: number, { from, to }: ForestPath): number {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const lengthSquared = dx * dx + dz * dz;
  const t =
    lengthSquared === 0
      ? 0
      : Math.min(1, Math.max(0, ((x - from.x) * dx + (z - from.z) * dz) / lengthSquared));
  return Math.hypot(x - (from.x + dx * t), z - (from.z + dz * t));
}

export interface PinePlacement extends CircleObstacle {
  height: number;
  scale: number;
  rotation: number;
}

// One jittered grid, independent of tree seed and graphics quality. Leave the
// original clearing, sightlines at the trailhead and a camera margin on trails.
function createPines(): PinePlacement[] {
  const pines: PinePlacement[] = [];
  const random = createSeededRandom(0x1a2b3c4d);
  function plant(x: number, z: number, scale: number) {
    pines.push({
      id: `pine-${pines.length}`,
      kind: 'circle',
      center: { x, z },
      height: scale * 2.8,
      radius: scale * 0.36,
      scale,
      rotation: random() * Math.PI,
    });
  }
  for (let ix = -38; ix <= 38; ix += 4) {
    for (let iz = -38; iz <= 38; iz += 4) {
      const x = ix + (random() - 0.5) * 2.5;
      const z = iz + (random() - 0.5) * 2.5;
      if (Math.hypot(x, z) < 10 || (Math.abs(x) < 5 && z < 15 && z > 0)) continue;
      if (FOREST_PATHS.some((path) => distanceToTrail(x, z, path) < 2.7)) continue;
      plant(x, z, 1.05 + random() * 1.12);
    }
  }
  for (let n = -FOREST_HALF_SIZE; n < FOREST_HALF_SIZE; n += 1.8) {
    for (const side of [-1, 1]) {
      const edge = side * (FOREST_HALF_SIZE + 1 + random() * 0.5);
      plant(edge, n, 1.35 + random());
      plant(n, edge, 1.35 + random());
    }
  }
  return pines;
}

export const FOREST_PINES = createPines();
export const FOREST_COLLIDERS = [...FOREST_OBSTACLES, ...FOREST_PINES];
export const FOREST_WORLD: CollisionWorld = {
  bounds: {
    minX: -FOREST_HALF_SIZE,
    maxX: FOREST_HALF_SIZE,
    minZ: -FOREST_HALF_SIZE,
    maxZ: FOREST_HALF_SIZE,
  },
  obstacles: FOREST_COLLIDERS,
};

export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export const LIGHT_SEED_PLACEMENTS: readonly LightSeedPlacement[] = [
  { id: 'home-glow', position: homeGlow, label: '归巢光种' },
  { id: 'mushroom-glow', position: FOREST_CHECKPOINTS.mushroomSlope, label: '菌伞光种' },
  { id: 'creek-glow', position: FOREST_CHECKPOINTS.creek, label: '溪语光种' },
];

export const CHECKPOINT_PLACEMENTS: readonly CheckpointPlacement[] = [
  { id: 'spawn', position: FOREST_CHECKPOINTS.spawn, label: '智慧树根' },
  { id: 'treeClearing', position: FOREST_CHECKPOINTS.treeClearing, label: '中央林地' },
  { id: 'mushroomSlope', position: FOREST_CHECKPOINTS.mushroomSlope, label: '蘑菇坡' },
  { id: 'creek', position: FOREST_CHECKPOINTS.creek, label: '溪流浅滩' },
  { id: 'ruinGate', position: FOREST_CHECKPOINTS.ruinGate, label: '遗迹门前' },
];

export const MEMORY_FRAGMENT_PLACEMENT: MemoryFragmentPlacement = {
  id: 'mossbound-echo',
  position: mossEcho,
  label: '覆苔回声',
  title: '记忆碎片 · 守望者的约定',
  passages: [
    '很久以前，守林人把第一束晨光藏进种子，约定森林黯淡时再将它们带回树根。',
    '石门记得他们离开的方向：沿溪水而下，再循着三道微光回到会呼吸的树旁。',
  ],
};

export const RESTORATION_NODE = {
  position: FOREST_CHECKPOINTS.ruinGate,
  label: '遗迹净化节点',
} as const;
