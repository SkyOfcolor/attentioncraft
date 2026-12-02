import type * as THREE from 'three';
import { createVoxelGeometry } from '@shared/voxel/meshBuilder';

export interface SceneryGeometries {
  cloud: THREE.BufferGeometry;
  groundOverworldA: THREE.BufferGeometry;
  groundOverworldB: THREE.BufferGeometry;
  groundNetherA: THREE.BufferGeometry;
  groundNetherB: THREE.BufferGeometry;
  islandA: THREE.BufferGeometry;
  islandB: THREE.BufferGeometry;
  groundEndA: THREE.BufferGeometry;
  groundEndB: THREE.BufferGeometry;
}

export function createSceneryGeometries(): SceneryGeometries {
  return {
    cloud: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 4.4, 0.8, 2.8, '#dce8de', 0.05);
      b.boxCenter(-1.1, 0.45, 0.2, 2.2, 0.65, 1.8, '#eef5f0', 0.08);
      b.boxCenter(1.2, 0.35, -0.3, 1.9, 0.55, 1.6, '#e7f0e9', 0.06);
    }),
    groundOverworldA: createVoxelGeometry((b) => {
      b.boxCenter(0, -1.2, 0, 9.5, 2.0, 9.5, '#6a523a');
      b.boxCenter(0, 0.0, 0, 9.6, 0.55, 9.6, '#5ca34e');
      b.boxCenter(2.2, 0.22, 0, 2.4, 0.2, 9.6, '#3e84b8', 0.12);
      b.boxCenter(-2.1, 1.25, -1.4, 2.4, 2.1, 2.4, '#c7a474');
      b.boxCenter(-2.1, 2.55, -1.4, 2.9, 0.7, 2.9, '#6e4e32');
      b.boxCenter(-2.1, 3.15, -1.4, 1.9, 0.6, 1.9, '#5e4229');
      b.boxCenter(-1.8, 1.1, 2.4, 0.7, 1.8, 0.7, '#664a32');
      b.boxCenter(-1.8, 2.3, 2.4, 2.4, 1.4, 2.4, '#44823b');
    }),
    groundOverworldB: createVoxelGeometry((b) => {
      b.boxCenter(0, -1.2, 0, 8.8, 2.0, 8.8, '#6a523a');
      b.boxCenter(0, 0.0, 0, 9.0, 0.55, 9.0, '#559648');
      b.boxCenter(1.5, 1.2, -1.5, 0.7, 2.0, 0.7, '#59402b');
      b.boxCenter(1.5, 2.2, -1.5, 2.5, 1.1, 2.5, '#35683a');
      b.boxCenter(1.5, 3.1, -1.5, 1.6, 1.0, 1.6, '#407c45');
      b.boxCenter(-2.2, 1.0, 1.8, 0.65, 1.7, 0.65, '#664a32');
      b.boxCenter(-2.2, 2.1, 1.8, 2.1, 1.3, 2.1, '#4c8f41');
    }),
    groundNetherA: createVoxelGeometry((b) => {
      b.boxCenter(0, -1.2, 0, 9.2, 2.2, 9.2, '#5c2224');
      b.boxCenter(0, 0.0, 0, 9.4, 0.55, 9.4, '#782b2c');
      b.boxCenter(1.6, 0.24, 0.6, 3.6, 0.22, 4.2, '#ff681c', 0.85);
      b.boxCenter(-2.2, 1.1, 0, 2.6, 1.8, 8.8, '#361a20');
      b.boxCenter(-2.2, 2.2, -3.2, 0.5, 0.6, 0.5, '#ff9838', 0.8);
    }),
    groundNetherB: createVoxelGeometry((b) => {
      b.boxCenter(0, -1.2, 0, 8.6, 2.1, 8.6, '#572022');
      b.boxCenter(0, 0.0, 0, 8.8, 0.55, 8.8, '#73292b');
      b.boxCenter(-1.5, 0.22, -1.2, 2.8, 0.2, 3.2, '#ff5e14', 0.82);
      b.boxCenter(1.8, 1.2, 1.2, 0.75, 2.1, 0.75, '#7a2538');
      b.boxCenter(1.8, 2.4, 1.2, 2.6, 1.2, 2.6, '#a62639');
      b.boxCenter(1.8, 2.0, 1.2, 1.2, 0.5, 1.2, '#ffb84d', 0.85);
    }),
    islandA: createVoxelGeometry((b) => {
      b.boxCenter(0, -1.6, 0, 5.2, 2.2, 5.2, '#6d757a');
      b.boxCenter(0, -0.25, 0, 5.6, 0.9, 5.6, '#7a593f');
      b.boxCenter(0, 0.35, 0, 5.7, 0.45, 5.7, '#5fa352');
      b.boxCenter(-1.1, 1.4, -0.6, 0.75, 2.0, 0.75, '#664a32');
      b.boxCenter(-1.1, 2.6, -0.6, 2.3, 1.4, 2.3, '#46823d');
      b.boxCenter(-1.1, 3.4, -0.6, 1.4, 0.8, 1.4, '#569948');
      b.boxCenter(1.1, 0.54, 0.9, 1.8, 0.14, 1.6, '#4389b8', 0.12);
    }),
    islandB: createVoxelGeometry((b) => {
      b.boxCenter(0, -1.4, 0, 4.2, 1.9, 4.2, '#666e75');
      b.boxCenter(0, -0.2, 0, 4.5, 0.8, 4.5, '#7a593f');
      b.boxCenter(0, 0.35, 0, 4.6, 0.42, 4.6, '#58964c');
      b.boxCenter(0.5, 1.3, 0.2, 0.65, 1.8, 0.65, '#59402b');
      b.boxCenter(0.5, 2.1, 0.2, 2.2, 0.9, 2.2, '#35663a');
      b.boxCenter(0.5, 2.9, 0.2, 1.5, 0.9, 1.5, '#3f7844');
      b.boxCenter(0.5, 3.6, 0.2, 0.8, 0.7, 0.8, '#4a8a50');
    }),
    groundEndA: createVoxelGeometry((b) => {
      b.boxCenter(0, -1.5, 0, 7.6, 2.4, 7.6, '#c7c28f');
      b.boxCenter(0, 0.0, 0, 7.8, 0.6, 7.8, '#ded9a4');
      b.boxCenter(-1.8, 2.2, -1.2, 1.8, 4.2, 1.8, '#1a1326');
      b.boxCenter(-1.8, 4.6, -1.2, 0.8, 0.8, 0.8, '#e855ff', 0.9);
      b.boxCenter(2.0, 1.3, 1.4, 0.55, 2.4, 0.55, '#6b4778');
      b.boxCenter(2.0, 2.7, 1.4, 0.8, 0.8, 0.8, '#a66ebf', 0.35);
    }),
    groundEndB: createVoxelGeometry((b) => {
      b.boxCenter(0, -1.4, 0, 6.4, 2.1, 6.4, '#c2bd8a');
      b.boxCenter(0, 0.0, 0, 6.6, 0.55, 6.6, '#dbd6a0');
      b.boxCenter(1.2, 1.6, 0.4, 1.5, 3.1, 1.5, '#201730');
      b.boxCenter(-1.5, 1.2, -1.0, 0.5, 2.1, 0.5, '#6b4778');
      b.boxCenter(-1.5, 2.4, -1.0, 0.75, 0.75, 0.75, '#b278cc', 0.35);
    }),
  };
}
