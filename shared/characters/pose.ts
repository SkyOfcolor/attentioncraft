import type { CharacterId, PoseInputState, PoseState } from './types';

const DEG = Math.PI / 180;

/**
 * Evaluate skeletal joint rotations and facial expression for a character at a given time.
 */
export function evaluatePose(
  id: CharacterId,
  time: number,
  state: PoseInputState = {},
): PoseState {
  const cat = id === 'nyaruko';
  const gem = id === 'Gemini';
  const gpt = id === 'ChatGPT';
  const ds = id === 'DeepSeek';
  const pose: Record<string, [number, number, number]> = {};
  const set = (boneId: string, rx = 0, ry = 0, rz = 0): void => {
    pose[boneId] = [rx, ry, rz];
  };

  const anim = state.animate === false ? 0 : 1;
  const t = time * anim;
  const breathe = Math.sin(t * (gpt ? 1.75 : ds ? 2.45 : gem ? 2.25 : cat ? 2.6 : 1.9));
  const sway = Math.sin(t * (gpt ? 0.85 : ds ? 1.25 : gem ? 1.15 : cat ? 1.3 : 0.95));
  const greet = state.greet || 0;
  const lookX = Math.max(-1, Math.min(1, state.lookX || 0));
  const lookY = Math.max(-1, Math.min(1, state.lookY || 0));

  let blink = 0;
  if (anim) {
    const period = gpt ? 4.6 : ds ? 3.8 : gem ? 4.1 : cat ? 3.7 : 4.5;
    const phase = (time + (gpt ? 0.8 : ds ? 2.9 : gem ? 2.1 : cat ? 1.2 : 0.3)) % period;
    if (phase < 0.16) {
      blink = Math.sin((phase / 0.16) * Math.PI);
    } else if (
      (cat || gem || ds) &&
      phase > 0.24 &&
      phase < 0.38 &&
      Math.floor(time / period) % 3 === 0
    ) {
      blink = Math.sin(((phase - 0.24) / 0.14) * Math.PI);
    }
  }

  if (gpt) {
    set('root', 0, 8 * DEG + sway * 1.1 * DEG, 0);
    set('pelvis', 0, -4 * DEG, -1 * DEG * sway);
    set('torso', -1 * DEG + breathe * 1.0 * DEG, -5 * DEG, 1.2 * DEG + sway * 0.9 * DEG);
    set('skirt', -1.5 * DEG, 0, sway * 1.0 * DEG);
    set('coatL', -1.5 * DEG + breathe * 1.3 * DEG, 0, (-5 + sway * 1.5) * DEG);
    set('coatR', -1.5 * DEG + breathe * 1.3 * DEG, 0, (5 + sway * 1.5) * DEG);
    set('coatBack', (5 + breathe * 2.0) * DEG, 0, 0);

    const wingFlap = (Math.sin(t * 2.1) * 5 + greet * 12) * DEG;
    set('wingL', 0, (22 + wingFlap / DEG) * DEG, (3 + breathe * 2.5) * DEG);
    set('wingR', 0, (-22 - wingFlap / DEG) * DEG, (-3 - breathe * 2.5) * DEG);

    const headYaw = (5 + lookX * 14 + Math.sin(t * 0.5) * 1.8) * DEG;
    const headPitch = (1 + lookY * 9 + breathe * 1.0 - greet * 2.5) * DEG;
    const headRoll = (-3 + sway * 1.2 - greet * 2) * DEG;
    set('head', headPitch, headYaw, headRoll);

    set('sideHairL', -2 * DEG, 0, 2 * DEG - headRoll * 0.3 + sway * 1.0 * DEG);
    set('sideHairR', -2 * DEG, 0, -2 * DEG - headRoll * 0.3 + sway * 1.0 * DEG);
    set('ahoge', (4 + breathe * 2.5) * DEG, 0, (-3 + sway * 4) * DEG);

    set('browL', 0, 0, 2 * DEG + greet * 4 * DEG);
    set('browR', 0, 0, -2 * DEG - greet * 4 * DEG);

    set('armLU', (-8 - breathe * 1.4) * DEG, 5 * DEG, (-12 - sway * 1.5) * DEG);
    set('armLL', (-18 - breathe * 1.5) * DEG, 6 * DEG, 4 * DEG);

    if (greet > 0.01) {
      const wave = Math.sin(t * 7.5) * 11 * DEG * greet;
      set(
        'armRU',
        (-10 * (1 - greet) - 24 * greet) * DEG,
        (-5 * (1 - greet) + 6 * greet) * DEG,
        (12 * (1 - greet) + 122 * greet) * DEG + wave * 0.3,
      );
      set(
        'armRL',
        (-18 * (1 - greet) - 18 * greet) * DEG,
        -6 * DEG,
        (-4 * (1 - greet) + 14 * greet) * DEG + wave,
      );
    } else {
      set('armRU', (-10 + breathe * 1.4) * DEG, -5 * DEG, (12 + sway * 1.5) * DEG);
      set('armRL', (-18 + breathe * 1.5) * DEG, -6 * DEG, -4 * DEG);
    }

    set('legLU', -6 * DEG, -6 * DEG, -3 * DEG);
    set('legLL', 8 * DEG, 0, 2 * DEG);
    set('legRU', 3 * DEG, 5 * DEG, 3 * DEG);
    set('legRL', 3 * DEG, 0, -2 * DEG);

    const tailSpeed = 1.45 + greet * 2.0;
    set('tail1', 0, Math.sin(t * tailSpeed) * 9 * DEG, 0);
    set('tail2', 0, Math.sin(t * tailSpeed - 0.8) * 12 * DEG, 0);
    set('tail3', 0, Math.sin(t * tailSpeed - 1.6) * 15 * DEG, 0);
  } else if (ds) {
    set('root', 0, -8 * DEG + sway * 1.6 * DEG, 0);
    set('pelvis', 0, 4 * DEG, 1.3 * DEG * sway);
    set('torso', 1.5 * DEG + breathe * 1.3 * DEG, 5 * DEG, -2 * DEG + sway * 1.3 * DEG);
    set('skirt', -2 * DEG - breathe * 0.8 * DEG, 0, sway * 1.2 * DEG);
    set('coatL', -1.5 * DEG + breathe * 1.2 * DEG, 0, (-4 + sway * 1.5) * DEG);
    set('coatR', -1.5 * DEG + breathe * 1.2 * DEG, 0, (4 + sway * 1.5) * DEG);
    set('coatBack', (4 + breathe * 1.8) * DEG, 0, 0);

    const headYaw = (-5 + lookX * 16 + Math.sin(t * 0.7) * 2.3) * DEG;
    const headPitch = (-1.5 + lookY * 10 + breathe * 1.5 - greet * 3.5) * DEG;
    const headRoll = (5 + sway * 2 + greet * 4.5) * DEG;
    set('head', headPitch, headYaw, headRoll);

    set('sideHairL', -2.5 * DEG, 0, 2.5 * DEG - headRoll * 0.35 + sway * 1.4 * DEG);
    set('sideHairR', -2.5 * DEG, 0, -2.5 * DEG - headRoll * 0.35 + sway * 1.4 * DEG);

    const finPhase = anim ? (time + 0.9) % 4.9 : 10;
    const finWiggle = finPhase < 0.32 ? Math.sin((finPhase / 0.32) * Math.PI * 2) * 10 * DEG : 0;
    set('finL', 0, 0, (breathe * 3 + greet * 7) * DEG + finWiggle);
    set('finR', 0, 0, (-breathe * 3 - greet * 7) * DEG - finWiggle);
    set('ahoge', (6 + breathe * 4) * DEG, 0, (-5 + sway * 6 + greet * 12) * DEG);

    set('browL', 0, 0, 5 * DEG + greet * 5 * DEG);
    set('browR', 0, 0, -5 * DEG - greet * 5 * DEG);

    set('armLU', (-14 - breathe * 1.8) * DEG, 6 * DEG, (-12 - sway * 1.8) * DEG);
    set('armLL', (-26 - breathe * 2) * DEG, 8 * DEG, 5 * DEG);

    if (greet > 0.01) {
      const wave = Math.sin(t * 10.5) * 16 * DEG * greet;
      set(
        'armRU',
        (-14 * (1 - greet) - 24 * greet) * DEG,
        (-6 * (1 - greet) + 8 * greet) * DEG,
        (12 * (1 - greet) + 134 * greet) * DEG + wave * 0.35,
      );
      set(
        'armRL',
        (-24 * (1 - greet) - 18 * greet) * DEG,
        -6 * DEG,
        (-5 * (1 - greet) + 14 * greet) * DEG + wave,
      );
    } else {
      set('armRU', (-14 + breathe * 1.8) * DEG, -6 * DEG, (12 + sway * 1.8) * DEG);
      set('armRL', (-24 + breathe * 2) * DEG, -6 * DEG, -5 * DEG);
    }

    set('legLU', 3 * DEG, -5 * DEG, -3 * DEG);
    set('legLL', 4 * DEG, 0, 2 * DEG);
    set('legRU', -7 * DEG, 6 * DEG, 4 * DEG);
    set('legRL', 9 * DEG, 0, -2 * DEG);

    const tailSpeed = 2.0 + greet * 3.0;
    const tailAmp = 1 + greet * 0.6;
    set('tail1', Math.sin(t * tailSpeed) * 5 * DEG, Math.sin(t * tailSpeed * 0.8) * 11 * DEG * tailAmp, 0);
    set('tail2', Math.sin(t * tailSpeed - 0.7) * 6 * DEG, Math.sin(t * tailSpeed * 0.8 - 0.8) * 14 * DEG * tailAmp, 0);
    set('tail3', Math.sin(t * tailSpeed - 1.4) * 8 * DEG, Math.sin(t * tailSpeed * 0.8 - 1.6) * 18 * DEG * tailAmp, 0);
  } else if (gem) {
    set('root', 0, -7 * DEG + sway * 1.5 * DEG, 0);
    set('pelvis', 0, 4 * DEG, 1.2 * DEG * sway);
    set('torso', 1.5 * DEG + breathe * 1.2 * DEG, 5 * DEG, -2 * DEG + sway * 1.2 * DEG);
    set('skirt', -2.5 * DEG - breathe * 0.8 * DEG, 0, sway * 1.2 * DEG);
    set('coatL', -2 * DEG + breathe * 1.6 * DEG, 0, (-4 + sway * 2) * DEG);
    set('coatR', -2 * DEG + breathe * 1.6 * DEG, 0, (4 + sway * 2) * DEG);
    set('coatBack', (5 + breathe * 2.2) * DEG, 0, 0);

    const headYaw = (-5 + lookX * 16 + Math.sin(t * 0.65) * 2.2) * DEG;
    const headPitch = (-1.5 + lookY * 10 + breathe * 1.4 - greet * 3.5) * DEG;
    const headRoll = (5.5 + sway * 1.8 + greet * 4.5) * DEG;
    set('head', headPitch, headYaw, headRoll);

    set('sideHairL', -2.5 * DEG, 0, 2.5 * DEG - headRoll * 0.35 + sway * 1.4 * DEG);
    set('sideHairR', -2.5 * DEG, 0, -2.5 * DEG - headRoll * 0.35 + sway * 1.4 * DEG);

    const earPhase = anim ? (time + 1.4) % 5.8 : 10;
    const twitchR = earPhase < 0.26 ? Math.sin((earPhase / 0.26) * Math.PI * 2) * 12 * DEG : 0;
    const earPhaseL = anim ? (time + 3.9) % 7.4 : 10;
    const twitchL = earPhaseL < 0.24 ? Math.sin((earPhaseL / 0.24) * Math.PI * 2) * 10 * DEG : 0;
    set('earL', (-4 - greet * 7) * DEG, 0, (4 + greet * 4) * DEG + twitchL);
    set('earR', (-4 - greet * 7) * DEG, 0, (-4 - greet * 4) * DEG - twitchR);
    set('ahoge', (5 + breathe * 3.5) * DEG, 0, (-4 + sway * 5.5 + greet * 10) * DEG);

    set('browL', 0, 0, 4 * DEG + greet * 5 * DEG);
    set('browR', 0, 0, -4 * DEG - greet * 5 * DEG);

    set('armLU', (-24 - breathe * 1.8) * DEG, 8 * DEG, (-9 - sway * 1.4) * DEG);
    set('armLL', (-44 - breathe * 2) * DEG, 12 * DEG, 8 * DEG);

    if (greet > 0.01) {
      const wave = Math.sin(t * 10) * 15 * DEG * greet;
      set(
        'armRU',
        (-14 * (1 - greet) - 24 * greet) * DEG,
        (-6 * (1 - greet) + 8 * greet) * DEG,
        (10 * (1 - greet) + 132 * greet) * DEG + wave * 0.35,
      );
      set(
        'armRL',
        (-22 * (1 - greet) - 18 * greet) * DEG,
        -6 * DEG,
        (-5 * (1 - greet) + 14 * greet) * DEG + wave,
      );
    } else {
      set('armRU', (-14 + breathe * 1.8) * DEG, -6 * DEG, (10 + sway * 1.5) * DEG);
      set('armRL', (-22 + breathe * 1.8) * DEG, -6 * DEG, -5 * DEG);
    }

    set('legLU', -7 * DEG, -6 * DEG, -3.5 * DEG);
    set('legLL', 9 * DEG, 0, 2.2 * DEG);
    set('legRU', 3 * DEG, 6 * DEG, 4 * DEG);
    set('legRL', 4 * DEG, 0, -2.2 * DEG);

    const tailSpeed = 2.1 + greet * 3.2;
    const tailAmp = 1 + greet * 0.6;
    set('tail1', 0, Math.sin(t * tailSpeed) * 13 * DEG * tailAmp, 0);
    set('tail2', 0, Math.sin(t * tailSpeed - 0.85) * 17 * DEG * tailAmp, 0);
    set('tail3', 0, Math.sin(t * tailSpeed - 1.7) * 21 * DEG * tailAmp, 0);
  } else if (cat) {
    set('root', 0, -9 * DEG + sway * 1.8 * DEG, 0);
    set('pelvis', 0, 5 * DEG, 1.5 * DEG * sway);
    set('torso', 2 * DEG + breathe * 1.4 * DEG, 6 * DEG, -2.5 * DEG + sway * 1.4 * DEG);
    set('skirt', -3 * DEG - breathe * 1.0 * DEG, 0, sway * 1.5 * DEG);

    const headYaw = (-7 + lookX * 16 + Math.sin(t * 0.7) * 2.5) * DEG;
    const headPitch = (-2 + lookY * 10 + breathe * 1.6 - greet * 4) * DEG;
    const headRoll = (6.5 + sway * 2.2 + greet * 5) * DEG;
    set('head', headPitch, headYaw, headRoll);

    set('sideHairL', -2.5 * DEG, 0, 3 * DEG - headRoll * 0.35 + sway * 1.5 * DEG);
    set('sideHairR', -2.5 * DEG, 0, -3 * DEG - headRoll * 0.35 + sway * 1.5 * DEG);

    const earPhase = anim ? (time * 1.0) % 5.3 : 10;
    const twitchR = earPhase < 0.28 ? Math.sin((earPhase / 0.28) * Math.PI * 2) * 14 * DEG : 0;
    const earPhaseL = anim ? (time + 2.6) % 7.1 : 10;
    const twitchL = earPhaseL < 0.24 ? Math.sin((earPhaseL / 0.24) * Math.PI * 2) * 10 * DEG : 0;
    set('earL', (-4 - greet * 8) * DEG, 0, (4 + greet * 5) * DEG + twitchL);
    set('earR', (-4 - greet * 8) * DEG, 0, (-4 - greet * 5) * DEG - twitchR);
    set('ahoge', (6 + breathe * 4) * DEG, 0, (-5 + sway * 6 + greet * 12) * DEG);

    set('browL', 0, 0, 6 * DEG + greet * 6 * DEG);
    set('browR', 0, 0, -6 * DEG - greet * 6 * DEG);

    set('armLU', (-12 - breathe * 2) * DEG, 6 * DEG, (-10 - sway * 1.8) * DEG);
    set('armLL', (-26 - breathe * 2.5) * DEG, 8 * DEG, 6 * DEG);

    if (greet > 0.01) {
      const wave = Math.sin(t * 10.5) * 16 * DEG * greet;
      set(
        'armRU',
        (-14 * (1 - greet) - 24 * greet) * DEG,
        (-6 * (1 - greet) + 8 * greet) * DEG,
        (11 * (1 - greet) + 134 * greet) * DEG + wave * 0.35,
      );
      set(
        'armRL',
        (-22 * (1 - greet) - 18 * greet) * DEG,
        -6 * DEG,
        (-5 * (1 - greet) + 14 * greet) * DEG + wave,
      );
    } else {
      set('armRU', (-14 + breathe * 2) * DEG, -6 * DEG, (11 + sway * 1.8) * DEG);
      set('armRL', (-22 + breathe * 2) * DEG, -6 * DEG, -5 * DEG);
    }

    set('legLU', 3 * DEG, -5 * DEG, -3.5 * DEG);
    set('legLL', 4 * DEG, 0, 2.5 * DEG);
    set('legRU', -8 * DEG, 7 * DEG, 4.5 * DEG);
    set('legRL', 11 * DEG, 0, -2.5 * DEG);

    const tailSpeed = 2.4 + greet * 3.5;
    const tailAmp = 1 + greet * 0.65;
    set('tail1', 0, Math.sin(t * tailSpeed) * 14 * DEG * tailAmp, 0);
    set('tail2', 0, Math.sin(t * tailSpeed - 0.85) * 18 * DEG * tailAmp, 0);
    set('tail3', 0, Math.sin(t * tailSpeed - 1.7) * 22 * DEG * tailAmp, 0);
  } else {
    set('root', 0, 11 * DEG + sway * 1.1 * DEG, 0);
    set('pelvis', 0, -5 * DEG, -1 * DEG * sway);
    set('torso', -1 * DEG + breathe * 1.0 * DEG, -6 * DEG, 1.5 * DEG + sway * 0.9 * DEG);

    set('coatL', -2 * DEG + breathe * 1.5 * DEG, 0, (-4 + sway * 1.5) * DEG);
    set('coatR', -2 * DEG + breathe * 1.5 * DEG, 0, (4 + sway * 1.5) * DEG);
    set('coatBack', (4 + breathe * 2.2) * DEG, 0, 0);

    const headYaw = (8 + lookX * 15 + Math.sin(t * 0.55) * 2.0) * DEG;
    const headPitch = (2 + lookY * 9 + breathe * 1.1 - greet * 3) * DEG;
    const headRoll = (-3.5 + sway * 1.2 - greet * 2.5) * DEG;
    set('head', headPitch, headYaw, headRoll);

    set('sideHairL', -2 * DEG, 0, 2 * DEG - headRoll * 0.3 + sway * 1.0 * DEG);
    set('sideHairR', -2 * DEG, 0, -2 * DEG - headRoll * 0.3 + sway * 1.0 * DEG);

    set('browL', 0, 0, -2 * DEG + greet * 5 * DEG);
    set('browR', 0, 0, 3 * DEG - greet * 4 * DEG);

    set('armLU', (5 + breathe * 1.5) * DEG, 4 * DEG, (-7 - sway * 1.2) * DEG);
    set('armLL', (-16 - breathe * 1.5) * DEG, 5 * DEG, 4 * DEG);

    if (greet > 0.01) {
      const wave = Math.sin(t * 7.5) * 12 * DEG * greet;
      set(
        'armRU',
        (-16 * (1 - greet) - 28 * greet) * DEG,
        (-6 * (1 - greet) + 6 * greet) * DEG,
        (9 * (1 - greet) + 120 * greet) * DEG + wave * 0.3,
      );
      set(
        'armRL',
        (-26 * (1 - greet) - 20 * greet) * DEG,
        (-8 * (1 - greet) - 6 * greet) * DEG,
        (-5 * (1 - greet) + 16 * greet) * DEG + wave,
      );
    } else {
      set('armRU', (-16 - breathe * 1.5) * DEG, -6 * DEG, (9 + sway * 1.2) * DEG);
      set('armRL', (-26 - breathe * 1.8) * DEG, -8 * DEG, -5 * DEG);
    }

    set('legLU', -7 * DEG, -7 * DEG, -4 * DEG);
    set('legLL', 9 * DEG, 0, 2.5 * DEG);
    set('legRU', 3 * DEG, 5 * DEG, 3 * DEG);
    set('legRL', 3 * DEG, 0, -2 * DEG);
  }

  return {
    pose,
    expr: {
      blink,
      happy: greet,
      lookX: lookX + (anim ? Math.sin(t * 0.45) * 0.18 : 0),
      lookY,
    },
  };
}
