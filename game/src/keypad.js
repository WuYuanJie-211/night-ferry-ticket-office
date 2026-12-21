// Night Ferry Ticket Office — keypad and dial hit geometry.
// One job: turn a click on a keypad key or a dial ring into a state action.

import { ROOM } from './config.js';
import { pressDigit, submitKeypad, cycleDial } from './state.js';

const LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'];

// Cash keypad grid, matching drawKeypadGrid in room.js (x=592, y=518).
export function cashKeyAt(x, y) {
  const gx = ROOM.cashChest.x + 26;
  const gy = ROOM.cashChest.y + 70;
  const kw = 34, kh = 24, gap = 6;
  for (let i = 0; i < 12; i++) {
    const kx = gx + (i % 3) * (kw + gap);
    const ky = gy + Math.floor(i / 3) * (kh + gap);
    if (x >= kx && x < kx + kw && y >= ky && y < ky + kh) return LABELS[i];
  }
  return null;
}

// Door keypad grid, matching drawDoorKeypadBolt in room.js.
export function doorKeyAt(x, y) {
  const gx = 1064 + 20;
  const gy = 292 + 34 + 22;
  const kw = 26, kh = 17, gap = 5;
  for (let i = 0; i < 12; i++) {
    const kx = gx + (i % 3) * (kw + gap);
    const ky = gy + Math.floor(i / 3) * (kh + gap);
    if (x >= kx && x < kx + kw && y >= ky && y < ky + kh) return LABELS[i];
  }
  return null;
}

// Safe rings: click a window to cycle its ring up; right half cycles down.
export function dialRingAt(x, y) {
  const f = ROOM.safe;
  for (let i = 0; i < 3; i++) {
    const wx = f.x + 22 + i * 54;
    const wy = f.y + 44 + 38;
    if (x >= wx && x < wx + 44 && y >= wy && y < wy + 30) {
      return { ring: i, dir: x < wx + 22 ? -1 : 1 };
    }
  }
  const cx = f.x + f.w / 2, cy = f.y + 152;
  const dist = Math.hypot(x - cx, y - cy);
  if (dist <= 42) {
    const ring = dist > 32 ? 0 : dist > 22 ? 1 : 2;
    return { ring, dir: x < cx ? -1 : 1 };
  }
  return null;
}

export function pressKeyLabel(s, label) {
  if (label === 'C') {
    s.keypadEntry = '';
    return { ok: true, sound: 'click' };
  }
  if (label === '✓') {
    if (s.keypadEntry.length === 4) return submitKeypad(s);
    return { ok: false, sound: 'refuse' };
  }
  s.press = { id: `cashKey-${label}`, at: s.elapsed };
  return pressDigit(s, label);
}

export function handleDialClick(s, x, y) {
  const hit = dialRingAt(x, y);
  if (!hit) return null;
  return cycleDial(s, hit.ring, hit.dir);
}
