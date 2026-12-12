/** Scene lighting — ported from the original imperative renderer. */
import type { TreePalette } from '@dream-builder/ipc-contracts';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { DirectionalLight } from 'three';

export function Lighting({ palette }: { palette: TreePalette }) {
  const sun = useRef<DirectionalLight>(null);
  useFrame(({ camera }) => {
    const light = sun.current;
    if (!light) return;
    // Keep shadow texel density stable as the player crosses the outer trails.
    const x = Math.round(camera.position.x / 4) * 4;
    const z = Math.round(camera.position.z / 4) * 4;
    light.position.set(x - 5.1, 10.8, z + 5.4);
    light.target.position.set(x, 0, z);
    light.target.updateMatrixWorld();
  });
  return (
    <>
      <ambientLight color={0xc9f5df} intensity={0.52} />
      <hemisphereLight args={[0xb8f7dc, 0x30452f, 1.55]} />
      <directionalLight
        ref={sun}
        castShadow
        color={0xf7dfaa}
        intensity={2.65}
        position={[-3.4, 7.2, 3.6]}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={28}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
      <directionalLight color={0x9d8cff} intensity={1.55} position={[3.4, 3.8, -4.4]} />
      <pointLight color={palette.glow} intensity={3.8} distance={6.5} position={[0, 1.35, 0.25]} />
    </>
  );
}
