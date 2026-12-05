import type { BiomeSpec, BossType, EnemyType, PortalKind, RgbTuple, RosterEntry } from './types';

export const X_LIM = 10.6;
export const Z_TOP = -14.2;
export const Z_BOT = 12.2;
export const BEST_KEY = 'attention_craft_elytra_zero_best';

export function hexToSrgbTuple(hex: string): RgbTuple {
  const v = parseInt(hex.slice(1), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

export const ROSTER: readonly RosterEntry[] = [
  {
    id: 'Chiyo',
    label: 'CHIYO',
    skillName: '折跃箭阵',
    tokenHex: '#e2bd68',
    tokenRgb: hexToSrgbTuple('#e2bd68'),
    hasDragonWings: false,
    elytraTint: [0.68, 0.72, 0.78],
    weapon: 'crossbow',
    tagline: '精准自瞄 · 全屏弹射刀网',
    gear: '银灰鞘翅 · 3D 弩',
    weaponName: '自瞄单发连弩',
    weaponDesc: '锁定前方 48° 视野内最近敌机发射高速金箭；超频期间射速与单发伤害同步提升。',
    skillDesc: '清除贴脸敌弹并扇形射出 8 支高速穿透金箭，触边反弹 3 次自动锁敌并沿途切碎敌方弹幕。',
  },
  {
    id: 'Nyaruko',
    label: 'NYARUKO',
    skillName: '猫猫领域',
    tokenHex: '#eb88b0',
    tokenRgb: hexToSrgbTuple('#eb88b0'),
    hasDragonWings: false,
    elytraTint: [0.92, 0.8, 0.9],
    weapon: 'spread',
    tagline: '红蓝双异常 · 领域共振引爆',
    gear: '淡粉鞘翅 · 3D 弩',
    weaponName: '双色干涉波箭',
    weaponDesc: '每次发射两根反相正弦交织箭矢：天蓝箭施加减速，粉红箭施加虚弱易伤。',
    skillDesc: '展开 4.5s 随身双色领域：减速敌弹至 30%、维持敌机减速，同时附带红蓝印记的敌机将触发范围共振爆裂并消弹。',
  },
  {
    id: 'Gemini',
    label: 'GEMINI',
    skillName: '双子空袭',
    tokenHex: '#9d92f2',
    tokenRgb: hexToSrgbTuple('#9d92f2'),
    hasDragonWings: false,
    hasJetpack: true,
    weapon: 'cannon',
    tagline: '高频直线压制 · 全屏追踪轰炸',
    gear: '星光喷气背包 · 双联机炮',
    weaponName: '双联星光机关炮',
    weaponDesc: '高速射出双列并行星光弹幕，压制正面航线；超频期间中心追加第 3 道弹线。',
    skillDesc: '清空全屏敌弹并召唤双子战机向前掠过，清扫航道弹幕并齐射多枚追踪范围导弹。',
  },
  {
    id: 'ChatGPT',
    label: 'CHATGPT',
    skillName: '吞星龙息球',
    tokenHex: '#eeeaff',
    tokenRgb: hexToSrgbTuple('#eeeaff'),
    hasDragonWings: true,
    weapon: 'laser',
    tagline: '纵轴穿透激光 · 吸弹蓄力反击',
    gear: '白龙双翼',
    weaponName: '白龙光束',
    weaponDesc: '零弹道延迟的持续纵轴穿透激光，直接灼烧正前方整条直线上的所有敌机。',
    skillDesc: '暂停激光进入 2s 无敌蓄力，将场上敌弹吸入前方引力光球使其膨胀，蓄满后向前发射高伤穿透龙息球。',
  },
  {
    id: 'DeepSeek',
    label: 'DEEPSEEK',
    skillName: '巨鲸跃海',
    tokenHex: '#5cb8f5',
    tokenRgb: hexToSrgbTuple('#5cb8f5'),
    hasDragonWings: false,
    elytraTint: [0.64, 0.82, 0.98],
    weapon: 'onigiri',
    tagline: '延时爆裂清杂 · 纵轴巨鲸碾压',
    gear: '海蓝鞘翅',
    weaponName: '破片饭团',
    weaponDesc: '向前投掷延时饭团，命中或引信归零时发生范围爆炸并向六向迸射高速米粒碎片。',
    skillDesc: '自后方召唤巨鲸沿纵轴向前碾压推进，大范围清扫航道敌弹并对沿途敌机造成巨额冲撞伤害。',
  },
];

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
