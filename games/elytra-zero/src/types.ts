import type { CharacterId, CharacterRig } from '@shared/characters/types';
import type { BufferGeometry, Color } from 'three';

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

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
  | 'riceShard'
  | 'reflectedCounter'
  | 'reflectedFireball'
  | 'triceratops'
  | 'stegosaur'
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
  | 'flatbread';

export type EnemyBulletMeshId =
  | 'enemyShot'
  | 'boneArrow'
  | 'enemyOrb'
  | 'shulkerOrb'
  | 'claudeShot'
  | 'claudeCreamShot'
  | 'fireball'
  | 'counterOrb'
  | 'witherSkull'
  | 'witherBlue'
  | 'plasmaShot'
  | 'creeperShot';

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
  | 'illager_glider'
  | 'vex'
  | 'illager_tower'
  | 'tnt_catapult'
  | 'tnt'
  | 'skeleton_tower'
  | 'wither_catapult'
  | 'phantom_rider'
  | 'creeper_launcher'
  | 'blastling'
  | 'end_skiff'
  | 'prism_weaver'
  | 'rift_glider'
  | 'amber_obelisk'
  | 'lich_shadow'
  | 'nether_turret'
  | 'end_crystal_tower'
  | 'shulker'
  | 'phantom'
  | 'creeper'
  | 'blaze'
  | 'ghast'
  | BossType;

export type BossType = 'boss_flagship' | 'boss_wither' | 'boss_lich' | 'boss_dragon' | 'boss_claude';

export type PickupKind = 'swap' | 'skill' | 'heart' | 'nether_star' | 'envelope';

export type BiomeId = 'overworld_day' | 'nether' | 'overworld_night' | 'end' | 'shattered';

export type SurfaceKind = 'ocean' | 'lava' | 'void';

export type PortalKind = 'nether' | 'night' | 'end' | 'rift' | 'dawn';

export type RgbTuple = readonly [number, number, number];

export type PilotUpdate = (state: SimulationState, events: SimulationEvents, dt: number) => void;

export type PilotPreviewRig = Pick<CharacterRig, 'root' | 'updatePose' | 'dispose'>;

interface PilotModel {
  createFlyerGeometry(): BufferGeometry;
  createPreviewRig(fogColor: Color): PilotPreviewRig;
}

interface PilotSkill {
  readonly name: string;
  readonly description: string;
  readonly activate: (state: SimulationState, events: SimulationEvents) => void;
  readonly canActivate?: (player: PlayerState) => boolean;
}

export interface RosterEntry {
  readonly id: string;
  readonly model: CharacterId | PilotModel;
  readonly name: string;
  readonly label: string;
  readonly tokenHex: string;
  readonly tokenRgb: RgbTuple;
  readonly hasDragonWings: boolean;
  readonly hasJetpack?: boolean;
  readonly elytraTint?: RgbTuple;
  readonly tagline: string;
  readonly gear: string;
  readonly weaponName: string;
  readonly weaponDesc: string;
  readonly firePrimary: PilotUpdate;
  readonly skill?: PilotSkill;
  readonly update?: PilotUpdate;
  readonly onExit?: (state: SimulationState) => void;
  readonly isBeamActive?: (player: PlayerState) => boolean;
}

export interface BiomeSpec {
  readonly id: BiomeId;
  readonly name: string;
  readonly surface: SurfaceKind;
  readonly sky: RgbTuple;
  readonly fog: RgbTuple;
  readonly cloudTint: RgbTuple;
  readonly cloudAlpha: number;
  readonly terrains: readonly TerrainMeshId[];
  readonly airPool: readonly EnemyType[];
  readonly groundPool: readonly EnemyType[];
  readonly bossType: BossType;
  readonly portalKind: PortalKind;
  readonly groundY: number;
}

export interface PlayerState {
  charIdx: number;
  parade: ReturnType<typeof import('./parade').createParadeState>;
  x: number;
  z: number;
  vx: number;
  vz: number;
  roll: number;
  hp: number;
  maxHp: number;
  skills: number;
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
  reflected?: 'fireball' | 'counter';
  reflectionTarget?: Enemy;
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
  reflectable?: 'fireball' | 'counter';
  skullFuse?: number;
}

export interface Enemy {
  dragon?: import('./dragonBattle').DragonBattle;
  queen?: import('./dragonQueen').DragonQueen;
  goldMarks?: number;
  goldTime?: number;
  swordStacks?: number;
  swordTime?: number;
  carriedTime?: number;
  type: EnemyType;
  ground?: boolean;
  x: number;
  z: number;
  baseX: number;
  vx: number;
  vz: number;
  hp: number;
  maxHp: number;
  radius: number;
  score: number;
  age: number;
  fireCd: number;
  specialCd: number;
  attack: number;
  stage: number;
  stun: number;
  shields: number;
  suppliesDropped: number;
  targetX: number;
  targetZ: number;
  owner?: Enemy;
  flash: number;
  color: string;
  slowTimer: number;
  weakenTimer: number;
  resonanceCd: number;
}

export interface Pickup {
  x: number;
  z: number;
  kind: PickupKind;
  bossSupply?: boolean;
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

export interface BattleHazard {
  kind: 'wither' | 'breath' | 'prism' | 'charge';
  x: number;
  z: number;
  endX: number;
  endZ: number;
  radius: number;
  age: number;
  warn: number;
  active: number;
  owner?: Enemy;
}

export interface PortalTransition {
  kind: PortalKind;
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
  formationsSpawned: number;
  spawnTimer: number;
  shake: number;
  time: number;
  blackHoleBlend: number;
  portalCharge: number;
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
  hazards: BattleHazard[];
  energyOrbs: EnergyOrbEntity[];
  clouds: CloudScenery[];
  islands: IslandScenery[];
}
