// Night Ferry Ticket Office — keypad and dial hit geometry.
// One job: turn a click on a keypad key or a dial ring into a state action.

import { ROOM } from './config.js';
import { pressDigit, submitKeypad, cycleDial, cycleDoorDial } from './state.js';

const LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'];

// Cash keypad grid, matching drawKeypadGrid in room.js (x=592, y=518).
// The cash drawer holds the only keypad; the door locks are a keyed bolt
// and a dial bolt.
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

// Safe rings: click a window's left half to cycle its ring down, right
// half to cycle it up.
export function dialRingAt(x, y) {
  const f = ROOM.safe;
  for (let i = 0; i < 3; i++) {
    const wx = f.x + 22 + i * 54;
    const wy = f.y + 44 + 38;
    if (x >= wx && x < wx + 44 && y >= wy && y < wy + 36) {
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

// Door dial rings, matching drawLock3 in room.js: three windows at
// x=1080+i*34, y=490, 30×26; left half cycles down, right half up.
export function doorDialRingAt(x, y) {
  for (let i = 0; i < 3; i++) {
    const wx = 1080 + i * 34;
    const wy = 490;
    if (x >= wx && x < wx + 30 && y >= wy && y < wy + 26) {
      return { ring: i, dir: x < wx + 15 ? -1 : 1 };
    }
  }
  return null;
}

export function pressKeyLabel(s, label) {
  // While the display dims after a wrong code, every key is ignored.
  if (s.elapsed < s.keypadDimUntil) return { ok: false, sound: 'refuse' };
  s.press = { id: `${s.keypadTarget ?? 'cash'}Key-${label}`, at: s.elapsed };
  if (label === 'C') {
    s.keypadEntry = '';
    return { ok: true, sound: 'click' };
  }
  if (label === '✓') {
    // Submit the current entry as an attempt, partial entries included.
    if (s.keypadEntry.length === 0) return { ok: false, sound: 'refuse' };
    return submitKeypad(s);
  }
  return pressDigit(s, label);
}

export function handleDialClick(s, x, y) {
  const hit = dialRingAt(x, y);
  if (!hit) return null;
  return cycleDial(s, hit.ring, hit.dir);
}

export function handleDoorDialClick(s, x, y) {
  const hit = doorDialRingAt(x, y);
  if (!hit) return null;
  return cycleDoorDial(s, hit.ring, hit.dir);
}
