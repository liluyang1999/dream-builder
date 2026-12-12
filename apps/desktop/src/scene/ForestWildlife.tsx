import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type * as THREE from 'three';
import type { Vec2 } from '../game/playerMotion';
import { createTrailGuide } from '../game/trailGuide';

export function TrailMoth({ goal, reducedMotion }: { goal: Vec2; reducedMotion: boolean }) {
  const guide = useMemo(() => createTrailGuide(goal), [goal]);
  const body = useRef<THREE.Group>(null);
  const wings = useRef<THREE.Group>(null);
  useFrame(({ clock, controls }) => {
    const player = (controls as { target: THREE.Vector3 } | null)?.target;
    if (!player || !body.current || !wings.current) return;
    const waypoint = guide(player);
    const dx = waypoint.x - player.x;
    const dz = waypoint.z - player.z;
    const time = reducedMotion ? 0 : clock.elapsedTime;
    const reach = Math.min(
      1,
      (1.45 + Math.sin(time * 2.6) * 0.18) / Math.max(0.01, Math.hypot(dx, dz)),
    );
    body.current.position.set(
      player.x + dx * reach,
      1.48 + Math.sin(time * 3) * 0.12,
      player.z + dz * reach,
    );
    body.current.rotation.y = Math.atan2(dx, dz);
    for (const wing of wings.current.children) {
      wing.rotation.z = Math.sign(wing.position.x) * (0.35 + 0.54 * Math.sin(time * 17));
    }
  });

  return (
    <group name="trail-moth" ref={body}>
      <mesh scale={[0.046, 0.05, 0.14]}>
        <octahedronGeometry />
        <meshBasicMaterial color="#fffbc4" toneMapped={false} />
      </mesh>
      <group ref={wings}>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.025, 0, 0]}>
            <mesh
              position={[side * 0.13, 0, 0.03]}
              scale={[0.16, 0.034, 0.106]}
              rotation={[0, -side * 0.4, 0]}
            >
              <octahedronGeometry />
              <meshBasicMaterial color="#ffce58" toneMapped={false} />
            </mesh>
            <mesh position={[side * 0.08, 0, -0.08]} scale={[0.09, 0.032, 0.072]}>
              <octahedronGeometry />
              <meshBasicMaterial color="#fff7ac" toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export function ForestHare({
  position,
  reducedMotion,
}: { position: [number, number, number]; reducedMotion: boolean }) {
  const head = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (head.current)
      head.current.rotation.y = reducedMotion
        ? 0
        : 0.4 * Math.sin(clock.elapsedTime * 1.7 + position[0]);
  });
  return (
    <group name="forest-hare" position={position} rotation={[0, -0.56, 0]}>
      <mesh position={[0, 0.24, -0.08]} scale={[0.25, 0.25, 0.33]} castShadow>
        <dodecahedronGeometry />
        <meshToonMaterial color="#d4bca0" />
      </mesh>
      <mesh position={[0, 0.27, -0.38]}>
        <icosahedronGeometry args={[0.11]} />
        <meshToonMaterial color="#fff3d5" />
      </mesh>
      <group ref={head} position={[0, 0.46, 0.13]}>
        <mesh castShadow>
          <dodecahedronGeometry args={[0.24]} />
          <meshToonMaterial color="#f3dfbf" />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh
              position={[0.12 * side, 0.27, -0.04]}
              rotation={[-0.24, 0, -side * 0.25]}
              scale={[0.082, 0.26, 0.072]}
            >
              <dodecahedronGeometry />
              <meshToonMaterial color="#edb698" />
            </mesh>
            <mesh position={[0.112 * side, 0.016, 0.18]}>
              <icosahedronGeometry args={[0.035]} />
              <meshBasicMaterial color="#352332" />
            </mesh>
          </group>
        ))}
      </group>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[0.12 * side, 0.08, 0.14]} scale={[0.09, 0.08, 0.16]}>
          <dodecahedronGeometry />
          <meshToonMaterial color="#fff3d5" />
        </mesh>
      ))}
    </group>
  );
}
