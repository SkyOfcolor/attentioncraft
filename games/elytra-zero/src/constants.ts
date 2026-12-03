import type { BiomeSpec, RgbTuple, RosterEntry } from './types';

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
    skillName: '金锋箭雨',
    tokenHex: '#e2bd68',
    tokenRgb: hexToSrgbTuple('#e2bd68'),
    hasDragonWings: false,
    elytraTint: [0.68, 0.72, 0.78],
    weapon: 'crossbow',
  },
  {
    id: 'nyaruko',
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
    skillName: '真·龙息炮',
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
    skillName: '',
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
    sky: [0.09, 0.16, 0.14],
    fog: [0.1, 0.18, 0.16],
    cloudTint: [1.0, 1.0, 1.0],
    cloudAlpha: 0.72,
    terrains: ['groundOverworldA', 'groundOverworldB'],
    groundY: -9.8,
  },
  {
    id: 'nether',
    name: '下界',
    sky: [0.17, 0.055, 0.055],
    fog: [0.22, 0.07, 0.06],
    cloudTint: [0.45, 0.24, 0.24],
    cloudAlpha: 0.42,
    terrains: ['groundNetherA', 'groundNetherB'],
    groundY: -10.2,
  },
  {
    id: 'sky',
    name: '空岛',
    sky: [0.068, 0.115, 0.118],
    fog: [0.08, 0.14, 0.14],
    cloudTint: [1.0, 1.0, 1.0],
    cloudAlpha: 0.8,
    terrains: ['islandA', 'islandB'],
    groundY: -11.5,
  },
  {
    id: 'end',
    name: '末地',
    sky: [0.085, 0.052, 0.135],
    fog: [0.1, 0.06, 0.16],
    cloudTint: [0.52, 0.36, 0.68],
    cloudAlpha: 0.34,
    terrains: ['groundEndA', 'groundEndB'],
    groundY: -11.0,
  },
];

export function getBiomeForWave(wave: number): BiomeSpec {
  return BIOMES[Math.floor((Math.max(1, wave) - 1) / 3) % BIOMES.length];
}
