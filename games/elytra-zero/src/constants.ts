import type { BiomeSpec, BossType, EnemyType, PortalKind, RgbTuple } from './types';

export const X_LIM = 10.6;
export const Z_TOP = -14.2;
export const Z_BOT = 12.2;
export const BEST_KEY = 'attention_craft_elytra_zero_best';

export function hexToSrgbTuple(hex: string): RgbTuple {
  const v = parseInt(hex.slice(1), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

export const BIOMES: readonly BiomeSpec[] = [
  {
    id: 'overworld_day',
    name: '主世界白天',
    airPool: ['illager_glider', 'vex'],
    groundPool: ['illager_tower', 'tnt_catapult'],
    bossType: 'boss_flagship',
    portalKind: 'nether',
    surface: 'ocean',
    sky: [0.075, 0.175, 0.215],
    fog: [0.09, 0.22, 0.27],
    cloudTint: [1.0, 1.0, 1.0],
    cloudAlpha: 0.68,
    terrains: ['groundOverworldA', 'groundOverworldB'],
    groundY: -10.2,
  },
  {
    id: 'nether',
    name: '下界',
    airPool: ['blaze', 'ghast'],
    groundPool: ['nether_turret', 'wither_catapult'],
    bossType: 'boss_wither',
    portalKind: 'night',
    surface: 'lava',
    sky: [0.19, 0.052, 0.045],
    fog: [0.27, 0.085, 0.05],
    cloudTint: [0.48, 0.25, 0.22],
    cloudAlpha: 0.4,
    terrains: ['groundNetherA', 'groundNetherB'],
    groundY: -10.4,
  },
  {
    id: 'overworld_night',
    name: '主世界夜晚',
    airPool: ['phantom', 'phantom_rider', 'creeper'],
    groundPool: ['creeper_launcher', 'skeleton_tower'],
    bossType: 'boss_lich',
    portalKind: 'end',
    surface: 'ocean',
    sky: [0.025, 0.045, 0.11],
    fog: [0.052, 0.085, 0.18],
    cloudTint: [0.31, 0.41, 0.68],
    cloudAlpha: 0.48,
    terrains: ['groundOverworldA', 'groundOverworldB'],
    groundY: -10.2,
  },
  {
    id: 'end',
    name: '末地',
    airPool: ['shulker', 'blastling', 'end_skiff'],
    groundPool: ['end_crystal_tower'],
    bossType: 'boss_dragon',
    portalKind: 'rift',
    surface: 'void',
    sky: [0.032, 0.045, 0.082],
    fog: [0.068, 0.052, 0.135],
    cloudTint: [0.42, 0.34, 0.62],
    cloudAlpha: 0.28,
    terrains: ['groundEndA', 'groundEndB'],
    groundY: -11.0,
  },
  {
    id: 'shattered',
    name: '破碎的世界',
    airPool: ['prism_weaver', 'rift_glider'],
    groundPool: ['amber_obelisk'],
    bossType: 'boss_claude',
    portalKind: 'dawn',
    surface: 'void',
    sky: [0.071, 0.032, 0.123],
    fog: [0.105, 0.063, 0.17],
    cloudTint: [0.69, 0.49, 0.83],
    cloudAlpha: 0.24,
    terrains: ['groundOverworldA', 'groundNetherB', 'groundEndA', 'islandA', 'groundEndB', 'islandB'],
    groundY: -8.8,
  },
];

export const PORTAL_LABELS: Record<PortalKind, string> = {
  nether: '下界传送门',
  night: '夜幕门',
  end: '末地传送门',
  rift: '维度裂隙',
  dawn: '晨曦归途门',
};

export const PORTAL_COLORS: Record<PortalKind, string> = {
  nether: '#bd75ff',
  night: '#759cff',
  end: '#77f3ca',
  rift: '#ff85e1',
  dawn: '#ffd47c',
};

export const BOSS_NAMES: Record<BossType, string> = {
  boss_flagship: '灾厄旗舰',
  boss_wither: '凋零',
  boss_lich: '巫妖王',
  boss_dragon: '末影龙母舰',
  boss_claude: 'Claude · 琥珀星芒魔女',
};

export function isBoss(type: EnemyType): type is BossType {
  return Object.prototype.hasOwnProperty.call(BOSS_NAMES, type);
}

export function getBiomeForWave(wave: number): BiomeSpec {
  return BIOMES[Math.floor((Math.max(1, wave) - 1) / 3) % BIOMES.length];
}

export function getLoop(wave: number): number {
  return Math.floor((Math.max(1, wave) - 1) / (BIOMES.length * 3));
}

export const AIRFLOW_LANES = [{ center: -5, slope: 0.24 }, { center: 5, slope: -0.19 }] as const;
export const AIRFLOW_HALF_WIDTH = 1.8;

export function inAirflow(x: number, z: number): boolean {
  for (const lane of AIRFLOW_LANES) {
    if (Math.abs(x - (lane.center + z * lane.slope)) < AIRFLOW_HALF_WIDTH) return true;
  }
  return false;
}
