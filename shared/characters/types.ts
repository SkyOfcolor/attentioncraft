import type * as THREE from 'three';

export const CHARACTER_IDS = ['Chiyo', 'Nyaruko', 'Gemini', 'ChatGPT', 'DeepSeek', 'jay', 'chenzong'] as const;

export type CharacterId = (typeof CHARACTER_IDS)[number];

export type Vec3Tuple = readonly [number, number, number];

export interface BoneSpec {
  id: string;
  parent: string | null;
  pivot: Vec3Tuple;
  geometry: THREE.BufferGeometry;
  isFace?: boolean;
}

export interface CharacterSpec {
  id: CharacterId;
  rimColor: string;
  bones: BoneSpec[];
}

export interface CharacterExpression {
  blink: number;
  happy: number;
  lookX: number;
  lookY: number;
}

export interface PoseInputState {
  lookX?: number;
  lookY?: number;
  greet?: number;
  animate?: boolean;
}

export interface PoseState {
  pose: Record<string, [number, number, number]>;
  expr: CharacterExpression;
}

export interface CharacterRig {
  readonly id: CharacterId;
  readonly root: THREE.Group;
  readonly bones: Record<string, THREE.Group>;
  readonly faceTexture: THREE.CanvasTexture;
  updatePose(time: number, state?: PoseInputState): void;
  setExpression(expr: CharacterExpression): void;
  dispose(): void;
}

export interface FlyerBakeOptions {
  hasCrossbow?: boolean;
  hasCannon?: boolean;
  bowAccent?: string;
  scale?: number;
}

export interface BakedFlyerMeshes {
  body: THREE.BufferGeometry;
  wingL: THREE.BufferGeometry | null;
  wingR: THREE.BufferGeometry | null;
}
