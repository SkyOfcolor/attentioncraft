import { BIOMES, BOSS_NAMES } from './constants';
import { ROSTER } from './roster';
import type { ElytraSimulation } from './simulation';
import type { BiomeId, BossType } from './types';

const mapImages: Record<BiomeId, string> = {
  overworld_day: 'overworld',
  nether: 'nether',
  overworld_night: 'night',
  end: 'end',
  shattered: 'shattered',
};

const bossCards: Record<BossType, { image: string; attacks: string }> = {
  boss_flagship: { image: 'flagship', attacks: '弩炮齐射、空投 TNT、图腾复活、尖牙光栅' },
  boss_wither: { image: 'wither', attacks: '三首齐射、护甲前压、横向冲撞' },
  boss_lich: { image: 'lich', attacks: '影分身、反制法球、破盾后近战追击' },
  boss_dragon: { image: 'mothership', attacks: '扇形龙息、水晶塔治疗。第二次遭遇起进入紫焰形态，新增火球、翼击、轰炸和五龙吐息。' },
  boss_claude: { image: 'claude', attacks: '旋转星弹、强化星弹、双重光束' },
};

const items = [
  ['totem', '不死图腾', '按颜色切换角色。同色图腾提供短暂超频和一次符卡充能。'],
  ['star', '下界之星', '符卡充能 +1，最多储存 5 次。击败凋零掉落的下界之星另有加分。'],
  ['apple', '金苹果', '恢复 1 点生命。'],
  ['envelope', '红包 · David 专属', 'David 拾取后触发 10 秒散射，另掉落一个金苹果或符卡补给。'],
] as const;

function addCard(panel: HTMLElement, title: string, text: string, image?: string): HTMLElement {
  const doc = panel.ownerDocument;
  const card = doc.createElement('article');
  if (image) {
    const preview = doc.createElement('img');
    preview.src = `/assets/elytra-guide/${image}.webp`;
    preview.width = 480;
    preview.height = 300;
    preview.loading = 'lazy';
    preview.alt = '';
    card.append(preview);
  }
  const heading = doc.createElement('h3');
  heading.textContent = title;
  const description = doc.createElement('p');
  description.textContent = text;
  card.append(heading, description);
  panel.append(card);
  return card;
}

export function mountFlightGuide(sim: ElytraSimulation, root: ParentNode = document): void {
  const dialog = root.querySelector<HTMLDialogElement>('[data-guide]');
  const opener = root.querySelector<HTMLButtonElement>('[data-guide-open]');
  if (!dialog || !opener) return;

  const buttons = dialog.querySelectorAll<HTMLButtonElement>('[data-guide-category]');
  const panels = dialog.querySelectorAll<HTMLElement>('[data-guide-panel]');
  for (const panel of panels) {
    switch (panel.dataset.guidePanel) {
      case 'pilots':
        for (const pilot of ROSTER) {
          const card = addCard(panel, pilot.name, pilot.weaponName, pilot.id.toLowerCase());
          const details = panel.ownerDocument.createElement('details');
          const summary = panel.ownerDocument.createElement('summary');
          summary.textContent = '普攻与符卡';
          details.append(summary);
          const attack = panel.ownerDocument.createElement('p');
          attack.textContent = pilot.weaponDesc;
          details.append(attack);
          if (pilot.skill) {
            const skill = panel.ownerDocument.createElement('p');
            skill.textContent = `${pilot.skill.name} · ${pilot.skill.description}`;
            details.append(skill);
          }
          card.append(details);
        }
        break;
      case 'maps':
        for (const [index, biome] of BIOMES.entries()) {
          addCard(panel, biome.name, `首轮第 ${index * 3 + 1}–${index * 3 + 3} 波 · ${BOSS_NAMES[biome.bossType]}`, mapImages[biome.id]);
        }
        break;
      case 'items':
        for (const [image, title, text] of items) addCard(panel, title, text, image);
        break;
      case 'bosses':
        for (const [index, biome] of BIOMES.entries()) {
          const { image, attacks } = bossCards[biome.bossType];
          addCard(panel, BOSS_NAMES[biome.bossType], `首轮第 ${(index + 1) * 3} 波 · ${attacks}`, image);
          if (biome.bossType === 'boss_dragon') {
            addCard(panel, '末影龙母', '第三次遭遇母舰时，从龙蛋破壳登场。两条血，使用预警冲刺、折返、换位和六向裂隙爆弹。', 'dragon-queen');
          }
        }
        break;
    }
  }

  let resumeOnClose = false;
  opener.addEventListener('click', () => {
    if (dialog.open) return;
    dialog.showModal();
    resumeOnClose = sim.state.phase === 'playing';
    if (resumeOnClose) sim.togglePause();
  });
  dialog.addEventListener('close', () => {
    if (resumeOnClose) sim.resumeGame();
    resumeOnClose = false;
    opener.focus();
  });
  dialog.addEventListener('keydown', (event) => event.stopPropagation());

  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const tab of buttons) tab.setAttribute('aria-pressed', String(tab === button));
      for (const panel of panels) panel.hidden = panel.dataset.guidePanel !== button.dataset.guideCategory;
    });
  }
}
