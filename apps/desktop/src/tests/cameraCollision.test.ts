// @vitest-environment node

import { describe, expect, test } from 'vitest';
import {
  type CameraObstacle,
  cameraClearanceDistance,
  recoverCameraDistance,
} from '../game/cameraCollision';

const target = { x: 0, y: 1, z: 0 };
const desired = { x: 0, y: 1, z: 6 };
const wall: CameraObstacle = {
  id: 'wall',
  kind: 'rect',
  minX: -1,
  maxX: 1,
  minZ: 3,
  maxZ: 3.4,
  height: 2,
};
const tree: CameraObstacle = {
  id: 'tree',
  kind: 'circle',
  center: { x: 0, z: 3 },
  radius: 0.7,
  height: 6,
};

describe('third-person camera obstacle clearance', () => {
  test('keeps the requested distance when the view is clear or above a low obstacle', () => {
    expect(cameraClearanceDistance(target, desired, [])).toBe(6);
    expect(cameraClearanceDistance(target, desired, [{ ...wall, height: 0.4 }])).toBe(6);
    expect(cameraClearanceDistance(target, { x: 6, y: 1, z: 0 }, [tree, wall])).toBe(6);
  });

  test('stops before a wall or trunk with a camera-volume margin', () => {
    expect(cameraClearanceDistance(target, desired, [wall])).toBeCloseTo(2.82);
    expect(cameraClearanceDistance(target, desired, [tree])).toBeCloseTo(2.12);
    expect(cameraClearanceDistance(target, desired, [wall, tree])).toBeCloseTo(2.12);
    expect(cameraClearanceDistance(target, desired, [tree, wall])).toBeCloseTo(2.12);
  });

  test('handles reverse, vertical and zero-length rays without NaN or phantom hits', () => {
    expect(cameraClearanceDistance(desired, target, [wall])).toBeCloseTo(2.42);
    expect(cameraClearanceDistance(target, target, [wall, tree])).toBe(0);
    expect(cameraClearanceDistance(target, { ...target, y: 8 }, [wall, tree])).toBe(7);
    expect(cameraClearanceDistance({ x: 0, y: 8, z: 3 }, { x: 0, y: 0, z: 3 }, [tree])).toBeCloseTo(
      1.82,
    );
  });

  test('only clips the intersection of horizontal and vertical intervals', () => {
    expect(cameraClearanceDistance(target, { x: 0, y: 8, z: 6 }, [wall])).toBeCloseTo(
      Math.hypot(7, 6),
    );
    expect(cameraClearanceDistance({ x: 0, y: 1, z: 3.2 }, desired, [wall])).toBe(0);
    expect(cameraClearanceDistance(target, desired, [{ ...wall, minX: 3, maxX: 4 }])).toBe(6);
  });

  test('shortens immediately and restores distance smoothly without overshooting', () => {
    expect(recoverCameraDistance(6, 2, 1 / 60, false)).toBe(2);
    let distance = 2;
    for (let frame = 0; frame < 60; frame += 1) {
      const next = recoverCameraDistance(distance, 6, 1 / 60, false);
      expect(next).toBeGreaterThan(distance);
      expect(next).toBeLessThanOrEqual(6);
      distance = next;
    }
    expect(distance).toBeCloseTo(6, 3);
    expect(recoverCameraDistance(2, 6, 0, false)).toBe(2);
    expect(recoverCameraDistance(2, 6, 10, false)).toBe(recoverCameraDistance(2, 6, 0.1, false));
    expect(recoverCameraDistance(2, 6, 1 / 60, true)).toBe(6);
  });
});
