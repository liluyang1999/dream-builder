// @vitest-environment node

import { describe, expect, test } from 'vitest';
import {
  FOREST_CHECKPOINTS,
  FOREST_WORLD,
  LIGHT_SEED_PLACEMENTS,
  MEMORY_FRAGMENT_PLACEMENT,
  RESTORATION_NODE,
} from '../game/forestLayout';
import { createInitialGameProgress } from '../game/gameProgress';
import { isWalkable } from '../game/playerMotion';
import { createTrailGuide, guideDestination } from '../game/trailGuide';

describe('forest guidance', () => {
  test('selects from remaining objectives without requiring a particular collection order', () => {
    const progress = createInitialGameProgress();
    expect(guideDestination(progress)).toBe(LIGHT_SEED_PLACEMENTS[0]);
    progress.seeds['creek-glow'] = 'collected';
    progress.seeds['home-glow'] = 'collected';
    expect(guideDestination(progress)).toBe(LIGHT_SEED_PLACEMENTS[1]);
  });

  test.each([...LIGHT_SEED_PLACEMENTS, RESTORATION_NODE])(
    'guides a player safely from every checkpoint and the memory to $label',
    ({ position }) => {
      const guide = createTrailGuide(position);
      for (const start of [
        ...Object.values(FOREST_CHECKPOINTS),
        MEMORY_FRAGMENT_PLACEMENT.position,
      ]) {
        const player = { ...start };
        let reached = false;
        for (let i = 0; i < 800; i++) {
          if (Math.hypot(position.x - player.x, position.z - player.z) < 0.25) {
            reached = true;
            break;
          }
          const point = guide(player);
          const dx = point.x - player.x;
          const dz = point.z - player.z;
          const scale = 0.2 / Math.hypot(dx, dz);
          player.x += dx * scale;
          player.z += dz * scale;
          if (!isWalkable(player, 0.34, FOREST_WORLD))
            throw new Error(`Blocked at ${JSON.stringify(player)}`);
        }
        expect(reached, JSON.stringify({ start, player })).toBe(true);
      }
    },
  );
});
