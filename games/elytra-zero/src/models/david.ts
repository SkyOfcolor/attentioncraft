import { bakeFlyerCharacter, createCharacterRig } from '@shared/characters/rig';
import { buildCharacterSpec } from '@shared/characters/specs';
import { createVoxelGeometry } from '@shared/voxel/meshBuilder';
import type { Color } from 'three';

function createDavidSpec() {
  const spec = buildCharacterSpec('Chiyo');
  spec.bones.push({
    id: 'paradeHat',
    parent: 'head',
    pivot: [0, 8.6, 0],
    geometry: createVoxelGeometry((m) => {
    m.boxCenter(0, 0.4, 0, 10, 1, 10, '#11756f');
    m.boxCenter(0, 2, 0, 7.8, 3, 7.8, '#18998a');
    m.boxCenter(0, 1.2, 0, 8, 0.7, 8, '#f5bd58');
    for (const z of [-2.3, 0, 2.3]) m.boxCenter(0, 4.1, z, 1.3, 1.8, 1.6, '#ffae54');
    }),
  });
  return spec;
}

export const davidModel = {
  createFlyerGeometry: () => bakeFlyerCharacter('Chiyo', {}, createDavidSpec()).body,
  createPreviewRig: (fogColor: Color) => createCharacterRig('Chiyo', fogColor, createDavidSpec()),
};
