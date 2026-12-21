// Night Ferry Ticket Office — mouse and keyboard input.
// One job: translate clicks, taps and keys into state actions, with a
// visible Tab focus ring so the whole chain is playable by keyboard alone.

import { HOTSPOTS, VIEW } from './config.js';
import { activate, pressDigit, closeKeypad, cycleDial, selectItem, hintVisible } from './state.js';
import { cashKeyAt, doorKeyAt, pressKeyLabel, handleDialClick } from './keypad.js';
import { inventorySlotRect } from './hud.js';
import { playSound } from './sound.js';

export function createInput(canvas, s, hooks) {
  const view = { focusId: null, focusIndex: -1 };

  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (VIEW.width / r.width),
      y: (e.clientY - r.top) * (VIEW.height / r.height),
    };
  }

  function act(result) {
    if (result && result.sound) playSound(result.sound);
    hooks.onMessage?.(s.message);
  }

  function inventoryAt(x, y) {
    for (let i = 0; i < s.inventory.length; i++) {
      const r = inventorySlotRect(i, s.inventory.length);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return s.inventory[i];
    }
    return null;
  }

  function hotspotAt(x, y) {
    // Door is the backdrop: specific locks win over the door rect.
    const ordered = [...HOTSPOTS].sort((a, b) => (a.id === 'door' ? 1 : 0) - (b.id === 'door' ? 1 : 0));
    for (const h of ordered) {
      const [hx, hy, hw, hh] = h.rect;
      if (x >= hx && x < hx + hw && y >= hy && y < hy + hh) return h.id;
    }
    return null;
  }

  function onPointer(e) {
    const { x, y } = toGame(e);
    if (s.escaped) {
      if (x >= 540 && x < 740 && y >= 460 && y < 504) hooks.onRestart?.();
      return;
    }
    const item = inventoryAt(x, y);
    if (item) { act(selectItem(s, item)); return; }
    if (s.keypadTarget === 'cash') {
      const lab = cashKeyAt(x, y);
      if (lab) { act(pressKeyLabel(s, lab)); return; }
    }
    if (s.keypadTarget === 'door') {
      const lab = doorKeyAt(x, y);
      if (lab) { act(pressKeyLabel(s, lab)); return; }
    }
    const dial = handleDialClick(s, x, y);
    if (dial) { act(dial); return; }
    const id = hotspotAt(x, y);
    if (id) {
      view.focusId = id;
      view.focusIndex = HOTSPOTS.findIndex((h) => h.id === id);
      act(activate(s, id));
    }
  }

  function focusableIds() {
    return HOTSPOTS.filter((h) => h.id !== 'hint' || hintVisible(s)).map((h) => h.id);
  }

  function onKey(e) {
    if (s.escaped) {
      if (e.key === 'r' || e.key === 'R' || e.key === 'Enter') hooks.onRestart?.();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const ids = focusableIds();
      view.focusIndex = (view.focusIndex + (e.shiftKey ? -1 : 1) + ids.length) % ids.length;
      view.focusId = ids[view.focusIndex];
      playSound('soft');
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      if (view.focusId) {
        e.preventDefault();
        act(activate(s, view.focusId));
      }
      return;
    }
    if (e.key === 'Escape') { closeKeypad(s); return; }
    if (e.key === 'h' || e.key === 'H') { act(activate(s, 'hint')); return; }
    if (/^[0-9]$/.test(e.key) && s.keypadTarget) { act(pressDigit(s, e.key)); return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      // Arrows cycle the focused safe ring (or the first unset ring).
      const ring = view.focusId === 'safeDial' ? 0 : s.dial.findIndex((d) => d === null);
      const dir = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : -1;
      act(cycleDial(s, ring < 0 ? 2 : ring, dir));
    }
  }

  canvas.addEventListener('pointerdown', onPointer);
  window.addEventListener('keydown', onKey);
  return view;
}
