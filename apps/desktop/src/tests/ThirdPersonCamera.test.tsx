import { cleanup, renderHook } from '@testing-library/react';
import type { ReactElement } from 'react';
import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { ThirdPersonCamera } from '../scene/ThirdPersonCamera';

const frame = vi.hoisted(() => ({
  callback: null as ((state: unknown, delta: number) => void) | null,
}));
const camera = new THREE.PerspectiveCamera();
let controls: { object: THREE.Camera; target: THREE.Vector3 } | null = null;

vi.mock('@react-three/fiber', () => ({
  useThree: (select: (state: { camera: THREE.Camera; controls: typeof controls }) => unknown) =>
    select({ camera, controls }),
  useFrame: (callback: NonNullable<typeof frame.callback>) => {
    frame.callback = callback;
  },
}));

vi.mock('@react-three/drei', () => ({ OrbitControls: () => null }));

function tick() {
  expect(frame.callback).not.toBeNull();
  frame.callback?.({}, 1 / 60);
}

function mountCamera(reducedMotion = false, intro = false) {
  const view = renderHook(
    ({ reducedMotion, intro }: { reducedMotion: boolean; intro: boolean }) =>
      ThirdPersonCamera({
        intro,
        enabled: true,
        reducedMotion,
        sensitivity: 60,
        target: [0, 1.08, 6.2],
      }),
    { initialProps: { reducedMotion, intro } },
  );
  const tree = view.result.current as ReactElement<{ camera: THREE.Camera }>;
  const orbitCamera = tree.props.camera;
  const mountedControls = { object: orbitCamera, target: new THREE.Vector3(0, 1.08, 6.2) };
  controls = mountedControls;
  view.rerender({ reducedMotion, intro });
  return { ...view, orbitCamera, mountedControls };
}

beforeEach(() => {
  controls = null;
  frame.callback = null;
  camera.position.set(0, 1.6, -2);
  camera.lookAt(0, 1.08, 6.2);
});
afterEach(cleanup);

describe('third-person camera render adapter', () => {
  test('frames the canopy once, allows immediate skip and respects reduced motion', () => {
    const { orbitCamera, mountedControls, rerender } = mountCamera(false, true);
    orbitCamera.position.set(0, 3.35, 12);
    orbitCamera.lookAt(mountedControls.target);
    tick();
    expect(camera.position.y).toBeGreaterThan(4);
    expect(orbitCamera.position.toArray()).toEqual([0, 3.35, 12]);
    rerender({ reducedMotion: false, intro: false });
    tick();
    expect(camera.position.distanceTo(orbitCamera.position)).toBeCloseTo(0);
    rerender({ reducedMotion: true, intro: true });
    tick();
    expect(camera.position.distanceTo(orbitCamera.position)).toBeCloseTo(0);
    rerender({ reducedMotion: false, intro: true });
    for (let i = 0; i < 200; i++) tick();
    expect(camera.position.distanceTo(orbitCamera.position)).toBeCloseTo(0);
  });

  test('clips the visible camera before the trunk and preserves requested zoom and orientation', () => {
    const { orbitCamera, mountedControls } = mountCamera();
    const requestedPosition = orbitCamera.position.clone();
    tick();
    expect(camera.position.z).toBeCloseTo(0.9);
    expect(orbitCamera.position.equals(requestedPosition)).toBe(true);
    expect(camera.quaternion.equals(orbitCamera.quaternion)).toBe(true);

    orbitCamera.position.set(0, 3.35, 12);
    orbitCamera.lookAt(mountedControls.target);
    const requestedDistance = orbitCamera.position.distanceTo(mountedControls.target);
    tick();
    expect(camera.position.distanceTo(mountedControls.target)).toBeLessThan(requestedDistance);
    for (let index = 0; index < 90; index += 1) tick();
    expect(camera.position.distanceTo(mountedControls.target)).toBeCloseTo(requestedDistance, 5);
    expect(orbitCamera.position.toArray()).toEqual([0, 3.35, 12]);
  });

  test('snaps on a checkpoint teleport and avoids recovery motion when reduced motion is active', () => {
    const { orbitCamera, rerender, mountedControls } = mountCamera();
    tick();
    orbitCamera.position.set(0, 3.35, 12);
    rerender({ reducedMotion: true, intro: false });
    tick();
    expect(camera.position.distanceTo(orbitCamera.position)).toBeCloseTo(0);

    rerender({ reducedMotion: false, intro: false });
    mountedControls.target.set(-6.2, 1.08, 1.8);
    orbitCamera.position.set(-6.2, 3.35, 7.8);
    tick();
    expect(camera.position.distanceTo(orbitCamera.position)).toBeCloseTo(0);
  });
});
