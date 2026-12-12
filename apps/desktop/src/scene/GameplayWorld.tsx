import {
  CHECKPOINT_PLACEMENTS,
  LIGHT_SEED_PLACEMENTS,
  MEMORY_FRAGMENT_PLACEMENT,
  RESTORATION_NODE,
} from '../game/forestLayout';
import { guideDestination } from '../game/trailGuide';
import { useAppStore } from '../state/store';
import { CheckpointMarker } from './CheckpointMarker';
import { ForestHare, TrailMoth } from './ForestWildlife';
import { LightSeed } from './LightSeed';
import { MemoryFragment } from './MemoryFragment';
import { RestorationNode } from './RestorationNode';

export function GameplayWorld({ reducedMotion }: { reducedMotion: boolean }) {
  const progress = useAppStore((state) => state.progress);
  const hints = useAppStore((state) => state.showHints);
  const destination = hints ? guideDestination(progress) : undefined;

  return (
    <group name="gameplay-world">
      {destination ? <TrailMoth goal={destination.position} reducedMotion={reducedMotion} /> : null}
      {progress.nodeState === 'restored' ? (
        <>
          <ForestHare
            position={[RESTORATION_NODE.position.x + 1.9, 0, RESTORATION_NODE.position.z - 0.4]}
            reducedMotion={reducedMotion}
          />
          <ForestHare position={[-1.65, 0, 0.45]} reducedMotion={reducedMotion} />
        </>
      ) : null}
      {LIGHT_SEED_PLACEMENTS.map((placement) => (
        <LightSeed
          key={placement.id}
          position={placement.position}
          state={progress.seeds[placement.id]}
          reducedMotion={reducedMotion}
        />
      ))}
      {CHECKPOINT_PLACEMENTS.map((placement) => (
        <CheckpointMarker
          key={placement.id}
          position={placement.position}
          active={progress.activeCheckpoint === placement.id}
          reducedMotion={reducedMotion}
        />
      ))}
      <MemoryFragment
        position={MEMORY_FRAGMENT_PLACEMENT.position}
        read={progress.memoriesRead.includes(MEMORY_FRAGMENT_PLACEMENT.id)}
        reducedMotion={reducedMotion}
      />
      <RestorationNode
        position={RESTORATION_NODE.position}
        state={progress.nodeState}
        reducedMotion={reducedMotion}
      />
      <pointLight
        color="#7df0bd"
        intensity={progress.nodeState === 'restored' ? 4.2 : 0}
        distance={15}
        position={[0, 2.4, 0]}
      />
    </group>
  );
}
