import * as THREE from 'three';
import { configurePixelTexture } from '@shared/voxel/materials';
import type { CharacterExpression, CharacterId } from './types';

export interface FaceTextureHandle {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
  update(expr: CharacterExpression): boolean;
  dispose(): void;
}

/**
 * Draw a 64x64 pixel-art character face onto a 2D canvas context.
 */
export function drawFaceCanvas(
  ctx: CanvasRenderingContext2D,
  id: CharacterId,
  expr: CharacterExpression,
): void {
  const cat = id === 'Nyaruko';
  const gem = id === 'Gemini';
  const gpt = id === 'ChatGPT';
  const ds = id === 'DeepSeek';
  const cute = cat || gem || ds;
  const skin = gpt ? '#f9eeec' : gem || ds ? '#f7e3dd' : cat ? '#f5dfd8' : '#e8cbb7';
  const skinShade = gpt ? '#ebdde0' : gem || ds ? '#ecd2cc' : cat ? '#ebd0c9' : '#d8b7a2';
  const skinForehead = gpt ? '#e6d8e0' : gem || ds ? '#e5c8ca' : cat ? '#e6c8c2' : '#d2b09a';

  ctx.clearRect(0, 0, 64, 64);
  ctx.fillStyle = skin;
  ctx.fillRect(0, 0, 64, 64);

  // Forehead shadow under bangs & lower face warmth
  ctx.fillStyle = skinForehead;
  ctx.fillRect(0, 0, 64, 15);
  ctx.fillStyle = skinShade;
  ctx.fillRect(0, 15, 64, 4);
  ctx.fillRect(0, 56, 64, 8);
  ctx.fillStyle = cute || gpt ? 'rgba(220, 168, 175, 0.25)' : 'rgba(182, 138, 114, 0.22)';
  ctx.fillRect(0, 0, 4, 64);
  ctx.fillRect(60, 0, 4, 64);

  // Cheek blush
  if (cute) {
    ctx.fillStyle = expr.happy > 0.3 ? '#f29eb6' : '#eeaec0';
    ctx.fillRect(4, 47, 9, 4);
    ctx.fillRect(51, 47, 9, 4);
    ctx.fillStyle = '#f8c7d4';
    ctx.fillRect(6, 48, 5, 2);
    ctx.fillRect(53, 48, 5, 2);
  } else if (gpt) {
    ctx.fillStyle = expr.happy > 0.3 ? 'rgba(232, 168, 192, 0.5)' : 'rgba(228, 174, 196, 0.3)';
    ctx.fillRect(5, 48, 8, 3);
    ctx.fillRect(51, 48, 8, 3);
  } else {
    ctx.fillStyle = expr.happy > 0.3 ? 'rgba(226, 152, 136, 0.45)' : 'rgba(216, 150, 132, 0.25)';
    ctx.fillRect(5, 48, 7, 3);
    ctx.fillRect(52, 48, 7, 3);
  }

  const blink = expr.blink || 0;
  const happy = expr.happy || 0;
  const lookX = Math.max(-1.6, Math.min(1.6, expr.lookX || 0));
  const lookY = Math.max(-1.0, Math.min(1.0, expr.lookY || 0));
  const pxOff = Math.round(lookX * 1.4);
  const pyOff = Math.round(lookY * 1.0);

  const eyes = [
    {
      x: 7,
      side: -1,
      irisTop: gpt ? '#5b4d7c' : ds ? '#224a88' : gem ? '#8a1e44' : cat ? '#912f55' : '#7a4d26',
      irisMid: gpt ? '#a999d4' : ds ? '#4f91e3' : gem ? '#e44f7a' : cat ? '#df6b9b' : '#c99346',
      irisBot: gpt ? '#e7dfff' : ds ? '#b8e8ff' : gem ? '#ffb3cc' : cat ? '#ffb8d4' : '#ffe091',
      pupil: gpt ? '#342c4a' : ds ? '#1a2d52' : '#231d27',
    },
    {
      x: 41,
      side: 1,
      irisTop: gpt ? '#5b4d7c' : ds ? '#224a88' : gem ? '#8f5516' : cat ? '#245880' : '#7a4d26',
      irisMid: gpt ? '#a999d4' : ds ? '#4f91e3' : gem ? '#edb035' : cat ? '#5ab5de' : '#c99346',
      irisBot: gpt ? '#e7dfff' : ds ? '#b8e8ff' : gem ? '#fff29c' : cat ? '#b9f5ff' : '#ffe091',
      pupil: gpt ? '#342c4a' : ds ? '#1a2d52' : gem ? '#2a1f1b' : '#1d222c',
    },
  ] as const;

  for (const eye of eyes) {
    const ex = eye.x;
    const ey = cute ? 30 : 31;
    const ew = 16;
    const eh = cute ? 16 : 14;

    if (happy > 0.55 && cute) {
      ctx.fillStyle = '#2d2633';
      ctx.fillRect(ex + 2, ey + 7, 12, 3);
      ctx.fillRect(ex, ey + 9, 4, 3);
      ctx.fillRect(ex + 12, ey + 9, 4, 3);
      ctx.fillStyle = '#53455c';
      ctx.fillRect(ex + 4, ey + 6, 8, 2);
      continue;
    }

    if (blink > 0.72) {
      ctx.fillStyle = '#2c2730';
      ctx.fillRect(ex, ey + eh - 4, ew, 3);
      if (eye.side < 0) ctx.fillRect(ex - 2, ey + eh - 6, 3, 2);
      else ctx.fillRect(ex + ew - 1, ey + eh - 6, 3, 2);
      continue;
    }

    const openH = blink > 0.25 ? Math.max(5, Math.round(eh * (1 - blink * 0.75))) : eh;
    const topY = ey + (eh - openH);

    ctx.fillStyle = '#f8f2ec';
    ctx.fillRect(ex, topY, ew, openH);
    ctx.fillStyle = '#ddd3cc';
    ctx.fillRect(ex, topY, ew, Math.min(3, openH));

    const iw = 11;
    const ih = Math.max(4, openH - 1);
    const ixBase = eye.side < 0 ? ex + 3 : ex + 2;
    const ix = Math.max(ex + 1, Math.min(ex + ew - iw - 1, ixBase + pxOff));
    const iy = Math.max(topY, Math.min(topY + openH - ih, topY + 1 + pyOff));

    ctx.fillStyle = eye.irisMid;
    ctx.fillRect(ix, iy, iw, ih);
    ctx.fillStyle = eye.irisTop;
    ctx.fillRect(ix, iy, iw, Math.max(2, Math.floor(ih * 0.42)));
    if (ih >= 6) {
      ctx.fillStyle = eye.irisBot;
      ctx.fillRect(ix + 1, iy + ih - 4, iw - 2, 3);
      ctx.fillRect(ix + 2, iy + ih - 5, iw - 4, 2);
    }
    const pw = 5;
    const ph = Math.max(2, Math.min(6, ih - 4));
    const px = ix + Math.floor((iw - pw) / 2);
    const py = iy + Math.floor((ih - ph) / 2);
    ctx.fillStyle = eye.pupil;
    ctx.fillRect(px, py, pw, ph);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ix + 1, iy + 1, 3, 3);
    if (ih >= 7) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.fillRect(ix + iw - 3, iy + ih - 4, 2, 2);
    }

    ctx.fillStyle = gpt ? '#4d465c' : '#2a2630';
    ctx.fillRect(ex - 1, topY - 2, ew + 2, 3);
    if (eye.side < 0) {
      ctx.fillRect(ex - 2, topY - 1, 2, 3);
    } else {
      ctx.fillRect(ex + ew, topY - 1, 2, 3);
    }
    ctx.fillStyle = cute || gpt ? '#d6afb7' : '#c6a593';
    ctx.fillRect(ex + 1, ey + eh, ew - 2, 1);
  }

  ctx.fillStyle = cute || gpt ? '#dfb9bc' : '#c7a491';
  ctx.fillRect(31, 47, 2, 2);

  // Mouth
  const mouthColor = cute || gpt ? '#9c5a6c' : '#8c6055';
  const mouthInner = cute || gpt ? '#e88da3' : '#b87a6c';
  ctx.fillStyle = mouthColor;

  if (ds) {
    if (happy > 0.35) {
      ctx.fillRect(25, 51, 14, 2);
      ctx.fillRect(26, 53, 12, 4);
      ctx.fillStyle = mouthInner;
      ctx.fillRect(27, 53, 10, 3);
      ctx.fillStyle = '#f8c3ce';
      ctx.fillRect(29, 55, 6, 1);
    } else {
      ctx.fillRect(26, 51, 12, 2);
      ctx.fillRect(27, 53, 10, 3);
      ctx.fillStyle = mouthInner;
      ctx.fillRect(28, 53, 8, 2);
    }
  } else if (cute) {
    if (happy > 0.45) {
      ctx.fillRect(26, 51, 12, 2);
      ctx.fillRect(27, 53, 10, 4);
      ctx.fillStyle = mouthInner;
      ctx.fillRect(28, 53, 8, 3);
      ctx.fillStyle = '#f8c3ce';
      ctx.fillRect(29, 55, 6, 1);
    } else {
      ctx.fillRect(25, 51, 2, 2);
      ctx.fillRect(27, 53, 4, 2);
      ctx.fillRect(31, 52, 2, 2);
      ctx.fillRect(33, 53, 4, 2);
      ctx.fillRect(37, 51, 2, 2);
    }
  } else if (gpt) {
    if (happy > 0.45) {
      ctx.fillRect(26, 51, 2, 2);
      ctx.fillRect(28, 53, 8, 2);
      ctx.fillRect(36, 51, 2, 2);
    } else {
      ctx.fillRect(28, 53, 8, 2);
      ctx.fillRect(27, 52, 1, 1);
      ctx.fillRect(36, 52, 1, 1);
    }
  } else {
    if (happy > 0.45) {
      ctx.fillRect(25, 51, 2, 2);
      ctx.fillRect(27, 53, 10, 2);
      ctx.fillRect(37, 51, 2, 2);
    } else {
      ctx.fillRect(27, 53, 8, 2);
      ctx.fillRect(35, 52, 2, 2);
      ctx.fillRect(37, 51, 1, 1);
    }
  }
}

/**
 * Create a 64x64 pixel-filtered CanvasTexture with dirty-checked expression updates.
 */
export function createFaceTexture(id: CharacterId): FaceTextureHandle {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to acquire 2D canvas context for character face texture.');
  }

  const texture = configurePixelTexture(new THREE.CanvasTexture(canvas));
  let lastKey = '';

  const update = (expr: CharacterExpression): boolean => {
    const key = `${Math.round(expr.blink * 10)}|${Math.round(expr.happy * 10)}|${Math.round(
      expr.lookX * 6,
    )}|${Math.round(expr.lookY * 6)}`;
    if (key === lastKey) return false;
    lastKey = key;
    drawFaceCanvas(ctx, id, expr);
    texture.needsUpdate = true;
    return true;
  };

  const dispose = (): void => {
    texture.dispose();
  };

  return { canvas, ctx, texture, update, dispose };
}
