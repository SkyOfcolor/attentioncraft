import { davidModel } from './models/david';
import { activateParade, canActivateParade, DAVID_ID, endParade, fireDavidPrimary, updateParade } from './parade';
import { hexToSrgbTuple } from './constants';
import type { RosterEntry } from './types';
import { activateRicochetArrows, fireCrossbow } from './pilots/chiyo';
import { activateCatDomain, clearCatDomain, fireInterferenceArrows, updateCatDomain } from './pilots/nyaruko';
import { activateAirstrike, fireTwinCannons } from './pilots/gemini';
import { activateDragonOrb, clearDragonCharge, fireDragonLaser, isDragonLaserActive, updateDragonOrb } from './pilots/chatgpt';
import { fireOnigiri, summonWhale } from './pilots/deepseek';

export const ROSTER: readonly [RosterEntry, ...RosterEntry[]] = [
  {
    id: 'Chiyo',
    model: 'Chiyo',
    name: 'Chiyo',
    label: 'CHIYO',
    tokenHex: '#e2bd68',
    tokenRgb: hexToSrgbTuple('#e2bd68'),
    hasDragonWings: false,
    elytraTint: [0.68, 0.72, 0.78],
    tagline: '精准自瞄 · 全屏弹射刀网',
    gear: '银灰鞘翅 · 3D 弩',
    weaponName: '自瞄单发连弩',
    weaponDesc: '锁定前方 48° 视野内最近敌机发射高速金箭；超频期间射速与单发伤害同步提升。',
    firePrimary: fireCrossbow,
    skill: {
      name: '折跃箭阵',
      description: '清除贴脸敌弹并扇形射出 8 支高速穿透金箭，触边反弹 3 次自动锁敌并沿途切碎敌方弹幕。',
      activate: activateRicochetArrows,
    },
  },
  {
    id: 'Nyaruko',
    model: 'Nyaruko',
    name: 'Nyaruko',
    label: 'NYARUKO',
    tokenHex: '#eb88b0',
    tokenRgb: hexToSrgbTuple('#eb88b0'),
    hasDragonWings: false,
    elytraTint: [0.92, 0.8, 0.9],
    tagline: '红蓝双异常 · 领域共振引爆',
    gear: '淡粉鞘翅 · 3D 弩',
    weaponName: '双色干涉波箭',
    weaponDesc: '每次发射两根反相正弦交织箭矢：天蓝箭施加减速，粉红箭施加虚弱易伤。',
    firePrimary: fireInterferenceArrows,
    update: updateCatDomain,
    onExit: clearCatDomain,
    skill: {
      name: '猫猫领域',
      description: '展开 4.5s 随身双色领域：减速敌弹至 30%、维持敌机减速，同时附带红蓝印记的敌机将触发范围共振爆裂并消弹。',
      activate: activateCatDomain,
    },
  },
  {
    id: 'Gemini',
    model: 'Gemini',
    name: 'Gemini',
    label: 'GEMINI',
    tokenHex: '#9d92f2',
    tokenRgb: hexToSrgbTuple('#9d92f2'),
    hasDragonWings: false,
    hasJetpack: true,
    tagline: '高频直线压制 · 全屏追踪轰炸',
    gear: '星光喷气背包 · 双联机炮',
    weaponName: '双联星光机关炮',
    weaponDesc: '高速射出双列并行星光弹幕，压制正面航线；超频期间中心追加第 3 道弹线。',
    firePrimary: fireTwinCannons,
    skill: {
      name: '双子空袭',
      description: '清空全屏敌弹并召唤双子战机向前掠过，清扫航道弹幕并齐射多枚追踪范围导弹。',
      activate: activateAirstrike,
    },
  },
  {
    id: 'ChatGPT',
    model: 'ChatGPT',
    name: 'ChatGPT',
    label: 'CHATGPT',
    tokenHex: '#eeeaff',
    tokenRgb: hexToSrgbTuple('#eeeaff'),
    hasDragonWings: true,
    tagline: '纵轴穿透激光 · 吸弹蓄力反击',
    gear: '白龙双翼',
    weaponName: '白龙光束',
    weaponDesc: '零弹道延迟的持续纵轴穿透激光，直接灼烧正前方整条直线上的所有敌机。',
    firePrimary: fireDragonLaser,
    update: updateDragonOrb,
    onExit: clearDragonCharge,
    isBeamActive: isDragonLaserActive,
    skill: {
      name: '吞星龙息球',
      description: '暂停激光进入 2s 无敌蓄力，将场上敌弹吸入前方引力光球使其膨胀，蓄满后向前发射高伤穿透龙息球。',
      activate: activateDragonOrb,
      canActivate: isDragonLaserActive,
    },
  },
  {
    id: 'DeepSeek',
    model: 'DeepSeek',
    name: 'DeepSeek',
    label: 'DEEPSEEK',
    tokenHex: '#5cb8f5',
    tokenRgb: hexToSrgbTuple('#5cb8f5'),
    hasDragonWings: false,
    elytraTint: [0.64, 0.82, 0.98],
    tagline: '延时爆裂清杂 · 纵轴巨鲸碾压',
    gear: '海蓝鞘翅',
    weaponName: '破片饭团',
    weaponDesc: '向前投掷延时饭团，命中或引信归零时发生范围爆炸并向六向迸射高速米粒碎片。',
    firePrimary: fireOnigiri,
    skill: {
      name: '巨鲸跃海',
      description: '自后方召唤巨鲸沿纵轴向前碾压推进，大范围清扫航道敌弹并对沿途敌机造成巨额冲撞伤害。',
      activate: summonWhale,
    },
  },
  {
    id: DAVID_ID,
    model: davidModel,
    name: 'David',
    label: 'David',
    tokenHex: '#ffae54',
    tokenRgb: hexToSrgbTuple('#ffae54'),
    hasDragonWings: false,
    elytraTint: [0.3, 0.85, 0.74],
    tagline: '画饼召恐龙 · 花车与红包助战',
    gear: '青绿鞘翅 · 恐龙花车',
    weaponName: '画饼',
    weaponDesc: '普通大饼造成 1 点伤害。恐龙触发概率从 5% 起步，每发普通大饼增加 1 个百分点，触发后重置。拾取红包可获得 10 秒三向金币散射。',
    firePrimary: fireDavidPrimary,
    update: updateParade,
    onExit: endParade,
    skill: {
      name: '项目来了',
      description: '乘上花车 6 秒，降低射速，每轮必定召出恐龙。与红包重叠时，金币散射变为恐龙散射。',
      activate: activateParade,
      canActivate: canActivateParade,
    },
  },
];

export const PILOTS_BY_ID: ReadonlyMap<string, RosterEntry> = new Map(
  ROSTER.map((pilot) => [pilot.id, pilot]),
);

export function getPilot(index: number): RosterEntry {
  return ROSTER[index] ?? ROSTER[0];
}

export function pickRandomPilotIndex(): number {
  return Math.floor(Math.random() * ROSTER.length);
}

export function getTotemPilotIndex(startIndex: number, age: number): number {
  return (startIndex + Math.floor(age / 1.45)) % ROSTER.length;
}
