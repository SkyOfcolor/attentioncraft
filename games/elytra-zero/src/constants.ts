import type { BiomeId, BiomeSpec, PortalKind, RgbTuple, RosterEntry } from './types';

export const X_LIM = 10.6;
export const Z_TOP = -14.2;
export const Z_BOT = 12.2;
export const BEST_KEY = 'attention_craft_elytra_zero_best';

export function hexToSrgbTuple(hex: string): RgbTuple {
  const v = parseInt(hex.slice(1), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

const pilots = [
  {
    id: 'Chiyo',
    label: 'CHIYO',
    skillName: '折跃箭阵',
    tokenHex: '#e2bd68',
    tokenRgb: hexToSrgbTuple('#e2bd68'),
    hasDragonWings: false,
    elytraTint: [0.68, 0.72, 0.78],
    weapon: 'crossbow',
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
  },
  {
    id: 'ChatGPT',
    label: 'CHATGPT',
    skillName: '吞星龙息球',
    tokenHex: '#eeeaff',
    tokenRgb: hexToSrgbTuple('#eeeaff'),
    hasDragonWings: true,
    weapon: 'laser',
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
  },
  {
    id: 'chenzong',
    label: 'David',
    skillName: '项目来了',
    tokenHex: '#ffae54',
    tokenRgb: hexToSrgbTuple('#ffae54'),
    hasDragonWings: false,
    elytraTint: [0.3, 0.85, 0.74],
    weapon: 'parade',
  },
] as const satisfies readonly RosterEntry[];

export const ROSTER: readonly (RosterEntry & { id: (typeof pilots)[number]['id'] })[] = pilots;

export const BIOMES: readonly BiomeSpec[] = [
  {
    id: 'overworld',
    name: '主世界',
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
    surface: 'lava',
    sky: [0.19, 0.052, 0.045],
    fog: [0.27, 0.085, 0.05],
    cloudTint: [0.48, 0.25, 0.22],
    cloudAlpha: 0.4,
    terrains: ['groundNetherA', 'groundNetherB'],
    groundY: -10.4,
  },
  {
    id: 'sky',
    name: '空岛',
    surface: 'void',
    sky: [0.16, 0.29, 0.38],
    fog: [0.26, 0.42, 0.52],
    cloudTint: [1.0, 1.0, 1.0],
    cloudAlpha: 0.88,
    terrains: ['islandA', 'islandB'],
    groundY: -11.5,
  },
  {
    id: 'end',
    name: '末地',
    surface: 'void',
    sky: [0.032, 0.045, 0.082],
    fog: [0.068, 0.052, 0.135],
    cloudTint: [0.42, 0.34, 0.62],
    cloudAlpha: 0.28,
    terrains: ['groundEndA', 'groundEndB'],
    groundY: -11.0,
  },
];

export const PORTAL_LABELS: Record<PortalKind, string> = {
  nether: '下界传送门',
  aether: '以太萤石水门',
  end: '末地传送门',
};

export function resolvePortalKind(from: BiomeId, to: BiomeId): PortalKind {
  if (to === 'nether' || (from === 'nether' && to === 'overworld')) return 'nether';
  if (to === 'sky' || (from === 'sky' && to === 'overworld')) return 'aether';
  return 'end';
}

export function getBiomeForWave(wave: number): BiomeSpec {
  return BIOMES[Math.floor((Math.max(1, wave) - 1) / 3) % BIOMES.length];
}
