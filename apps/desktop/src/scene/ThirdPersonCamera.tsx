import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { cameraClearanceDistance, recoverCameraDistance } from '../game/cameraCollision';
import { FOREST_COLLIDERS } from '../game/forestLayout';

interface CameraControls {
  object: THREE.Camera;
  target: THREE.Vector3;
}

export function ThirdPersonCamera({
  intro = false,
  enabled,
  reducedMotion,
  sensitivity,
  target,
}: {
  intro?: boolean;
  enabled: boolean;
  reducedMotion: boolean;
  sensitivity: number;
  target: [number, number, number];
}) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as CameraControls | null;
  // Orbit input owns an unobstructed camera. Clipping the rendered camera must
  // never overwrite the player's chosen zoom distance or feed back into input.
  const orbitCamera = useMemo(() => camera.clone(), [camera]);
  const offset = useMemo(() => new THREE.Vector3(), []);
  const previousTarget = useMemo(() => new THREE.Vector3(), []);
  const distanceRef = useRef<number | null>(null);
  const introTime = useRef(0);
  const canopy = useMemo(() => new THREE.Vector3(0, 3.25, 0), []);
  const opening = useMemo(() => new THREE.Vector3(-3.6, 5.1, 8.6), []);

  useFrame((_, delta) => {
    if (!controls || controls.object !== orbitCamera) return;
    const clearDistance = cameraClearanceDistance(
      controls.target,
      orbitCamera.position,
      FOREST_COLLIDERS,
    );
    const teleported = previousTarget.distanceToSquared(controls.target) > 1;
    const distance =
      distanceRef.current === null || teleported
        ? clearDistance
        : recoverCameraDistance(distanceRef.current, clearDistance, delta, reducedMotion);
    distanceRef.current = distance;
    previousTarget.copy(controls.target);
    offset.copy(orbitCamera.position).sub(controls.target).normalize();
    camera.position.copy(controls.target).addScaledVector(offset, distance);
    camera.quaternion.copy(orbitCamera.quaternion);
    if (!intro) introTime.current = 0;
    if (intro && !reducedMotion && introTime.current < 2.6) {
      introTime.current += Math.min(delta, 0.1);
      const t = THREE.MathUtils.smoothstep(introTime.current, 0, 2.6);
      camera.position.lerp(opening, 1 - t);
      camera.lookAt(offset.copy(canopy).lerp(controls.target, t));
    }
    camera.updateMatrixWorld();
  }, -0.25);

  return (
    <OrbitControls
      makeDefault
      camera={orbitCamera}
      enabled={enabled}
      enablePan={false}
      enableDamping={!reducedMotion}
      dampingFactor={0.06}
      minDistance={2.4}
      maxDistance={8.2}
      maxPolarAngle={Math.PI * 0.48}
      rotateSpeed={sensitivity / 100}
      target={target}
    />
  );
}
