import {
  FOREST_PATHS,
  LIGHT_SEED_PLACEMENTS,
  RESTORATION_NODE,
  distanceToTrail,
} from './forestLayout';
import type { GameProgress } from './gameProgress';
import type { Vec2 } from './playerMotion';

export function guideDestination(progress: GameProgress) {
  if (progress.nodeState === 'ready') return RESTORATION_NODE;
  return LIGHT_SEED_PLACEMENTS.find(({ id }) => progress.seeds[id] !== 'collected');
}

function distance(a: Vec2, b: Vec2) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

// The graph has a small, fixed set of shared junctions. Resolve distances once
// per destination rather than searching for a path on each animation frame.
export function createTrailGuide(goal: Vec2) {
  const remaining = new Map<Vec2, number>([[goal, 0]]);
  const next = new Map<Vec2, Vec2>();
  const cost = (point: Vec2) => remaining.get(point) ?? Number.POSITIVE_INFINITY;
  function connect(a: Vec2, b: Vec2) {
    const viaB = distance(a, b) + cost(b);
    if (viaB >= cost(a)) return false;
    remaining.set(a, viaB);
    next.set(a, b);
    return true;
  }
  for (let pass = 0; pass < FOREST_PATHS.length; pass++) {
    let changed = false;
    for (const { from, to } of FOREST_PATHS) {
      if (connect(from, to) || connect(to, from)) changed = true;
    }
    if (!changed) break;
  }

  return (player: Vec2): Vec2 => {
    if (distance(player, goal) < 2) return goal;
    let trail = FOREST_PATHS[0];
    let nearest = Number.POSITIVE_INFINITY;
    for (const path of FOREST_PATHS) {
      const gap = distanceToTrail(player.x, player.z, path);
      if (gap < nearest) {
        nearest = gap;
        trail = path;
      }
    }
    if (!trail) return goal;
    const { from, to } = trail;
    const point = distance(player, from) + cost(from) < distance(player, to) + cost(to) ? from : to;
    if (distance(player, point) < 0.45) return next.get(point) ?? goal;
    return point;
  };
}
