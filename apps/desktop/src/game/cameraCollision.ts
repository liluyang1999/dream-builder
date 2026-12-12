import type { WorldObstacle } from './playerMotion';

export interface CameraPoint {
  x: number;
  y: number;
  z: number;
}

export type CameraObstacle = WorldObstacle & { height: number };

/** Sweep a small camera volume against the same bounded key-obstacle layout. */
export function cameraClearanceDistance(
  target: CameraPoint,
  desired: CameraPoint,
  obstacles: readonly CameraObstacle[],
  radius = 0.18,
): number {
  const direction = {
    x: desired.x - target.x,
    y: desired.y - target.y,
    z: desired.z - target.z,
  };
  const distance = Math.hypot(direction.x, direction.y, direction.z);
  let fraction = 1;

  for (const obstacle of obstacles) {
    if (obstacle.kind === 'circle') {
      const reach = distance + obstacle.radius + radius;
      if (
        Math.abs(obstacle.center.x - target.x) > reach ||
        Math.abs(obstacle.center.z - target.z) > reach
      )
        continue;
    }
    const vertical = slab(target.y, direction.y, -radius, obstacle.height + radius);
    if (!vertical) continue;
    let horizontal: readonly [number, number] | null;
    if (obstacle.kind === 'circle') {
      const x = target.x - obstacle.center.x;
      const z = target.z - obstacle.center.z;
      const a = direction.x ** 2 + direction.z ** 2;
      const c = x ** 2 + z ** 2 - (obstacle.radius + radius) ** 2;
      if (a < 1e-12) {
        horizontal = c <= 0 ? [0, 1] : null;
      } else {
        const b = x * direction.x + z * direction.z;
        const discriminant = b * b - a * c;
        horizontal =
          discriminant < 0
            ? null
            : [(-b - Math.sqrt(discriminant)) / a, (-b + Math.sqrt(discriminant)) / a];
      }
    } else {
      const x = slab(target.x, direction.x, obstacle.minX - radius, obstacle.maxX + radius);
      const z = slab(target.z, direction.z, obstacle.minZ - radius, obstacle.maxZ + radius);
      horizontal = x && z ? [Math.max(x[0], z[0]), Math.min(x[1], z[1])] : null;
    }
    if (!horizontal) continue;
    const entry = Math.max(0, horizontal[0], vertical[0]);
    const exit = Math.min(1, horizontal[1], vertical[1]);
    if (entry <= exit) fraction = Math.min(fraction, entry);
  }

  return distance * fraction;
}

/** Shorten immediately; only outward recovery is damped and frame-time bounded. */
export function recoverCameraDistance(
  previous: number,
  clearDistance: number,
  delta: number,
  reducedMotion: boolean,
): number {
  if (reducedMotion || clearDistance <= previous) return clearDistance;
  return (
    previous + (clearDistance - previous) * (1 - Math.exp(-10 * Math.max(0, Math.min(delta, 0.1))))
  );
}

function slab(
  origin: number,
  direction: number,
  min: number,
  max: number,
): readonly [number, number] | null {
  if (Math.abs(direction) < 1e-12) return origin >= min && origin <= max ? [0, 1] : null;
  const first = (min - origin) / direction;
  const second = (max - origin) / direction;
  return [Math.min(first, second), Math.max(first, second)];
}
