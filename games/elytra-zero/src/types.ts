import type { CharacterId } from '@shared/characters/types';

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type WeaponKind = 'crossbow' | 'spread' | 'cannon' | 'laser' | 'onigiri' | 'parade';

export type SfxCue =
  | 'arrow'
  | 'cannon'
  | 'onigiri'
  | 'laserTick'
  | 'hit'
  | 'explode'
  | 'skill'
  | 'airstrike'
  | 'whale'
  | 'swap'
  | 'pickup'
  | 'hurt';

export type PlayerBulletMeshId =
  | 'arrowGold'
  | 'arrowRose'
  | 'arrowSky'
  | 'arrowAmethyst'
  | 'cannonRound'
  | 'guidedMissile'
  | 'onigiri'
  | 'triceratops'
  | 'stegosaur'
  | 'flowerFloat'
  | 'starFloat'
  | 'rex'
  | 'pterosaur'
  | 'mosasaur'
  | 'dragon'
  | 'ankylosaur'
  | 'raptor'
  | 'spine'
  | 'goldClaw'
  | 'clawMark'
  | 'chiyoAssist'
  | 'jayAssist'
  | 'goldCoin'
  | 'flatbread'
  | 'riceShard';

export type EnemyBulletMeshId =
  | 'enemyShot'
  | 'boneArrow'
  | 'enemyOrb'
  | 'shulkerOrb'
  | 'claudeShot'
  | 'claudeCreamShot';

export type TerrainMeshId =
  | 'groundOverworldA'
  | 'groundOverworldB'
  | 'groundNetherA'
  | 'groundNetherB'
  | 'islandA'
  | 'islandB'
  | 'groundEndA'
  | 'groundEndB';

export type EnemyType =
  | 'skeleton_tower'
  | 'nether_turret'
  | 'end_crystal_tower'
  | 'shulker'
  | 'phantom'
  | 'creeper'
  | 'blaze'
  | 'ghast'
  | 'boss_dragon'
  | 'boss_claude';

export type PickupKind = 'swap' | 'skill' | 'heart' | 'envelope';

export type BiomeId = 'overworld' | 'nether' | 'sky' | 'end';

export type SurfaceKind = 'ocean' | 'lava' | 'void';

export type PortalKind = 'nether' | 'aether' | 'end';

export type RgbTuple = readonly [number, number, number];

export interface RosterEntry {
  readonly id: CharacterId;
  readonly label: string;
  readonly skillName: string;
  readonly tokenHex: string;
  readonly tokenRgb: RgbTuple;
  readonly hasDragonWings: boolean;
  readonly hasJetpack?: boolean;
  readonly elytraTint?: RgbTuple;
  readonly weapon: WeaponKind;
}

export interface BiomeSpec {
  readonly id: BiomeId;
  readonly name: string;
  readonly surface: SurfaceKind;
  readonly sky: RgbTuple;
  readonly fog: RgbTuple;
  readonly cloudTint: RgbTuple;
  readonly cloudAlpha: number;
  readonly terrains: readonly [TerrainMeshId, TerrainMeshId];
  readonly groundY: number;
}

export interface PlayerState {
  charIdx: number;
  x: number;
  z: number;
  vx: number;
  vz: number;
  roll: number;
  hp: number;
  maxHp: number;
  skills: number;
  rexBonus: number;
  breadCount: number;
  envelopeBonusStacks: number;
  floatTime: number;
  envelopeTime: number;
  burstCd: number;
  speechTime: number;
  speech: string;
  fireCd: number;
  laserTickCd: number;
  invuln: number;
  overdrive: number;
  dragonBeam: number;
  catDomainTimer: number;
  gptOrbCharge: number;
  gptOrbAbsorbed: number;
}

export interface Bullet {
  x: number;
  z: number;
  vx: number;
  vz: number;
  dmg: number;
  mesh: PlayerBulletMeshId;
  paradeHits?: Set<Enemy>;
  volley?: Map<Enemy, number>;
  visualOnly?: boolean;
  markAngle?: number;
  attached?: Enemy;
  strikes?: number;
  pulseCd?: number;
  chainTarget?: Enemy;
  leapTime?: number;
  devoured?: boolean;
  paradeLaunch?: import('./parade').Dinosaur;
  heading?: number;
  flightBoost?: number;
  spineDelay?: number;
  breachTarget?: Enemy;
  breachDelay?: number;
  pierce?: number;
  lastHit?: Enemy | null;
  onigiri?: boolean;
  fuse?: number;
  ttl?: number;
  homing?: boolean;
  aoe?: number;
  missileTrail?: boolean;
  waveOriginX?: number;
  waveSign?: -1 | 1;
  waveAmp?: number;
  waveFreq?: number;
  waveAge?: number;
  waveNodesTriggered?: number;
  applySlow?: number;
  applyWeaken?: number;
  bouncesLeft?: number;
  sliceEnemyBullets?: boolean;
  goldenTrail?: boolean;
}

export interface EnemyBullet {
  riftAge?: number;
  x: number;
  z: number;
  vx: number;
  vz: number;
  mesh: EnemyBulletMeshId;
  homing?: boolean;
  homeTime?: number;
}

export interface Enemy {
  queen?: import('./dragonQueen').DragonQueen;
  dragon?: import('./dragonBattle').DragonBattle;
  type: EnemyType;
  ground?: boolean;
  x: number;
  z: number;
  baseX?: number;
  vx: number;
  vz: number;
  hp: number;
  maxHp: number;
  radius: number;
  score: number;
  age: number;
  fireCd: number;
  beamCd?: number;
  flash: number;
  color: string;
  slowTimer: number;
  weakenTimer: number;
  resonanceCd: number;
  goldMarks?: number;
  goldTime?: number;
  swordStacks?: number;
  swordTime?: number;
  carriedTime?: number;
}

export interface Pickup {
  x: number;
  z: number;
  kind: PickupKind;
  age: number;
  startIdx: number;
}

export interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  vrx: number;
  vry: number;
  size: number;
  rgb: RgbTuple;
  life: number;
  maxLife: number;
}

export interface Shockwave {
  x: number;
  z: number;
  r: number;
  maxR: number;
  life: number;
  tint: RgbTuple;
}

export interface WhaleEntity {
  x: number;
  z: number;
  vz: number;
  hitSet: Set<Enemy>;
}

export interface JetEntity {
  x: number;
  z: number;
  vz: number;
  salvoLeft: number;
  salvoCd: number;
  side: -1 | 1;
}

export interface GuardrailBeam {
  x: number;
  age: number;
  warn: number;
  active: number;
}

export interface EnergyOrbEntity {
  x: number;
  z: number;
  vz: number;
  radius: number;
  dmg: number;
  hitSet: Set<Enemy>;
}

export interface CloudScenery {
  x: number;
  y: number;
  z: number;
  speed: number;
  scale: number;
}

export interface IslandScenery {
  x: number;
  y: number;
  z: number;
  kind: TerrainMeshId;
  rot: number;
  scale: number;
}

export interface PortalTransition {
  kind: PortalKind;
  fromBiomeIdx: number;
  toBiomeIdx: number;
  z: number;
  vz: number;
  passed: boolean;
}

export interface SimulationInput {
  moveX: number;
  moveZ: number;
  pointerActive: boolean;
  pointerX: number;
  pointerZ: number;
}

export interface SimulationEvents {
  onSfx(cue: SfxCue): void;
  onToast(text: string): void;
  onHudDirty(): void;
  onOverlay(title: string, sub: string, btnText: string): void;
  onHideOverlay(): void;
}

export interface SimulationState {
  phase: GamePhase;
  score: number;
  bestScore: number;
  wave: number;
  dragonEncounters: number;
  waveKills: number;
  waveQuota: number;
  spawnTimer: number;
  shake: number;
  time: number;
  lastBiomeIdx: number;
  visualBiomeIdx: number;
  surfaceScroll: number;
  portal: PortalTransition | null;
  curSky: [number, number, number];
  curFog: [number, number, number];
  player: PlayerState;
  bullets: Bullet[];
  enemyBullets: EnemyBullet[];
  enemies: Enemy[];
  pickups: Pickup[];
  particles: Particle[];
  shockwaves: Shockwave[];
  whales: WhaleEntity[];
  jets: JetEntity[];
  beams: GuardrailBeam[];
  energyOrbs: EnergyOrbEntity[];
  clouds: CloudScenery[];
  islands: IslandScenery[];
}
