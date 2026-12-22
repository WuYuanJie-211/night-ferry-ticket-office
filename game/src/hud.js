// Night Ferry Ticket Office — heads-up display.
// One job: title, objective, timer and lock chips across the top; the
// narrative message and hint lines in-frame; a detailed inventory bar
// with named slots and empties; and the escaped settlement strip.
// v2: dark wood-and-brass register to match the rebuilt room.

import { PALETTE as P, ROOM, ITEMS } from './config.js';
import { formatClock, locksOpened, objectiveFor, hintVisible, settlementStats, itemName } from './state.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, fill, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, s, view) {
  drawTopBar(ctx, s);
  if (s.escaped) drawSettlement(ctx, s);
  drawHintButton(ctx, s, view);
  drawMessage(ctx, s);
  drawHintText(ctx, s);
  drawInventory(ctx, s);
  drawPickupFlight(ctx, s);
}

function drawTopBar(ctx, s) {
  const bar = ctx.createLinearGradient(0, 0, 0, ROOM.hudHeight);
  bar.addColorStop(0, '#21322F');
  bar.addColorStop(1, '#12201E');
  ctx.fillStyle = bar;
  ctx.fillRect(0, 0, 1280, ROOM.hudHeight);
  ctx.fillStyle = P.brass;
  ctx.fillRect(0, ROOM.hudHeight - 3, 1280, 3);
  ctx.fillStyle = 'rgba(217,169,78,0.25)';
  ctx.fillRect(0, ROOM.hudHeight - 6, 1280, 1.5);
  // title, top-left, two lines of small caps
  text(ctx, 'THE NIGHT FERRY', 18, 27, 'bold 19px Georgia, serif', P.cream);
  text(ctx, 'TICKET OFFICE · LAST BOAT 21:—', 18, 46, 'bold 11.5px Georgia, serif', P.brass);
  // objective, top-centre serif
  text(ctx, objectiveFor(s), 548, 39, 'italic bold 20px Georgia, serif', P.cream, 'center');
  // timer pill, top-right, amber mono
  roundRect(ctx, 842, 10, 112, 38, 19);
  ctx.fillStyle = '#2E2008'; ctx.fill();
  ctx.strokeStyle = P.timerAmber; ctx.lineWidth = 2.6; ctx.stroke();
  text(ctx, '◷ ' + formatClock(s.elapsed), 898, 38, 'bold 24px "Courier New", monospace', P.timerAmber, 'center');
  // three lock chips with names, then the counter
  const locks = [
    [s.padlockOpen, '1 PADLOCK'],
    [s.boltOpen, '2 BOLT'],
    [s.dialBoltOpen, '3 DIAL'],
  ];
  locks.forEach(([open, label], i) => {
    const x = 964 + i * 62, y = 10;
    roundRect(ctx, x, y, 56, 38, 7);
    ctx.fillStyle = open ? 'rgba(80,170,70,0.55)' : 'rgba(74,48,20,0.95)';
    ctx.fill();
    ctx.strokeStyle = open ? '#9AE87E' : P.brass;
    ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = open ? '#C4FFA8' : P.brass;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    if (open) ctx.arc(x + 28, y + 12, 7, Math.PI * 0.85, Math.PI * 2.05);
    else ctx.arc(x + 28, y + 12, 7, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = open ? '#C4FFA8' : P.brass;
    ctx.fillRect(x + 19.5, y + 12, 17, 12);
    text(ctx, label, x + 28, y + 35.5, `bold ${label.length > 6 ? 8.5 : 9.5}px Georgia, serif`, open ? '#C4FFA8' : P.cream, 'center');
  });
  text(ctx, `${locksOpened(s)}/3`, 1196, 31, 'bold 24px Georgia, serif', P.cream, 'center');
  text(ctx, 'locks open', 1196, 47, 'bold 11px Georgia, serif', P.muted, 'center');
}

// The hint pill is anchored low right, inset from the frame above the
// inventory bar — clear of the lit EXIT sign and the door furniture,
// and still a full-size amber pill that reads at tile size.
function drawHintButton(ctx, s, view) {
  if (!hintVisible(s)) return;
  const x = 1120, y = 676, w = 144, h = 48;
  roundRect(ctx, x, y, w, h, 24);
  ctx.fillStyle = view.focusId === 'hint' ? '#FFD98A' : P.timerAmber;
  ctx.fill();
  ctx.strokeStyle = P.brassDark; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, 'HINT (H)', x + w / 2, y + 31, 'bold 19px Georgia, serif', '#2A1C04', 'center');
}

// A taken hint stays on screen under the objective until the next state
// change clears it, so it can be read at leisure.
function drawHintText(ctx, s) {
  if (!s.hintText || s.escaped) return;
  ctx.font = 'italic 16px Georgia, serif';
  const w = Math.min(920, ctx.measureText(s.hintText).width + 40);
  roundRect(ctx, 640 - w / 2, 102, w, 33, 8);
  ctx.fillStyle = 'rgba(247,223,168,0.96)'; ctx.fill();
  ctx.strokeStyle = P.brassDark; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, '✦ ' + s.hintText, 640, 124, 'italic 16px Georgia, serif', '#4A3A14', 'center');
}

// The narrative message line sits beneath the objective, in-frame.
function drawMessage(ctx, s) {
  if (!s.message || s.escaped) return;
  const age = s.elapsed - s.messageAt;
  const alpha = age > 9 ? Math.max(0, 1 - (age - 9) / 2) : 1;
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'italic 17px Georgia, serif';
  const w = Math.min(940, ctx.measureText(s.message).width + 44);
  roundRect(ctx, 640 - w / 2, 64, w, 34, 8);
  ctx.fillStyle = 'rgba(8,16,18,0.88)'; ctx.fill();
  ctx.strokeStyle = 'rgba(217,169,78,0.75)'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, s.message, 640, 87, 'italic 17px Georgia, serif', P.cream, 'center');
  ctx.restore();
}

// Eight fixed slots: found items by name, the rest shown empty, so the
// bar itself counts progress the way the top entries' satchels do.
export const SLOT = { w: 84, h: 52, gap: 8, y: 742, total: 8 };

export function inventorySlotRect(i, count) {
  const total = Math.max(SLOT.total, count);
  const width = total * SLOT.w + (total - 1) * SLOT.gap;
  const x0 = 640 - width / 2;
  return { x: x0 + i * (SLOT.w + SLOT.gap), y: SLOT.y, w: SLOT.w, h: SLOT.h };
}

function drawInventory(ctx, s) {
  const bar = ctx.createLinearGradient(0, ROOM.inventoryTop, 0, 800);
  bar.addColorStop(0, '#2E2112');
  bar.addColorStop(1, '#1A1208');
  ctx.fillStyle = bar;
  ctx.fillRect(0, ROOM.inventoryTop, 1280, 64);
  ctx.fillStyle = P.brass;
  ctx.fillRect(0, ROOM.inventoryTop, 1280, 3);
  text(ctx, `INVENTORY ${s.inventory.length}`, 20, 768, 'bold 18px Georgia, serif', P.cream);
  text(ctx, 'click an item to hold it', 20, 786, 'italic 11.5px Georgia, serif', P.muted);
  text(ctx, 'Tab + Enter works too', 1260, 764, '11.5px Georgia, serif', P.muted, 'right');
  text(ctx, 'digits type on keypads', 1260, 782, '11.5px Georgia, serif', P.muted, 'right');
  for (let i = 0; i < SLOT.total; i++) {
    const r = inventorySlotRect(i, s.inventory.length);
    const item = s.inventory[i];
    if (!item) {
      // empty slots recede: inset, dim, no fill weight — the strip's
      // visual mass belongs to the items actually held
      roundRect(ctx, r.x + 11, r.y + 9, r.w - 22, r.h - 18, 6);
      ctx.strokeStyle = 'rgba(217,169,78,0.16)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, 'EMPTY', r.x + r.w / 2, r.y + 30, 'bold 9px Georgia, serif', 'rgba(157,179,172,0.32)', 'center');
      continue;
    }
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    const flying = s.pickup && s.pickup.item === item && s.elapsed - s.pickup.at < 0.55;
    const selected = s.selected === item;
    const fill = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    if (selected) { fill.addColorStop(0, '#FFE9B8'); fill.addColorStop(1, '#F0C86A'); }
    else { fill.addColorStop(0, '#42544C'); fill.addColorStop(1, '#2A3A34'); }
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = selected ? P.timerAmber : P.brass;
    ctx.lineWidth = selected ? 3.4 : 2.2;
    ctx.stroke();
    if (!flying) drawItemGlyph(ctx, item, r.x + r.w / 2, r.y + 18, selected);
    text(ctx, itemName(item), r.x + r.w / 2, r.y + 45, 'bold 12px Georgia, serif', selected ? '#3A2A08' : P.cream, 'center');
  }
}

export function drawItemGlyph(ctx, item, x, y, onLight = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.28, 1.28); // held items read at tile size
  const glyph = ITEMS[item]?.glyph;
  const brass = onLight ? '#7A5C1E' : '#E8BE62';
  if (glyph === 'key') {
    ctx.strokeStyle = item === 'padlockKey' ? (onLight ? '#8A6D2F' : '#F0C86A') : brass;
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(-9, 0, 6.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 2); ctx.lineTo(13, 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, 5); ctx.lineTo(9, 11); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(13, 6); ctx.lineTo(14, 12); ctx.stroke();
  } else if (glyph === 'stub') {
    ctx.fillStyle = '#C9B4DC'; ctx.fillRect(-18, -11, 36, 22);
    ctx.strokeStyle = 'rgba(46,42,32,0.55)'; ctx.lineWidth = 1.5;
    ctx.strokeRect(-18, -11, 36, 22);
    ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(7, -11); ctx.lineTo(7, 11); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = P.ink; ctx.font = 'bold 15px "Courier New", monospace'; ctx.textAlign = 'center';
    ctx.fillText(':10', -5.5, 5.5);
  } else if (glyph === 'page') {
    ctx.fillStyle = '#F2E7CE'; ctx.fillRect(-11, -12, 22, 24);
    ctx.strokeStyle = P.paperShade; ctx.lineWidth = 1.5; ctx.strokeRect(-11, -12, 22, 24);
    ctx.strokeStyle = 'rgba(46,42,32,0.65)'; ctx.lineWidth = 1.3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-7, -6 + i * 6.5); ctx.lineTo(7, -6 + i * 6.5); ctx.stroke();
    }
  } else if (glyph === 'card') {
    // the routine card: three scrambled glyph rows (bell 7, gate 2,
    // lamp 4) — values without order, never a ready-made 4-7-2
    ctx.fillStyle = '#E8D9B0'; ctx.fillRect(-22, -14, 44, 28);
    ctx.strokeStyle = 'rgba(46,42,32,0.55)'; ctx.lineWidth = 1.5; ctx.strokeRect(-22, -14, 44, 28);
    const rows = [['bell', '7'], ['gate', '2'], ['lamp', '4']];
    rows.forEach(([g, d], i) => {
      const ry = -8.5 + i * 8.5;
      ctx.strokeStyle = '#7A5C1E'; ctx.fillStyle = '#7A5C1E'; ctx.lineWidth = 1.5;
      if (g === 'lamp') { ctx.beginPath(); ctx.arc(-16, ry, 3, 0, Math.PI * 2); ctx.fill(); }
      else if (g === 'bell') { ctx.beginPath(); ctx.arc(-16, ry + 1, 3.6, Math.PI, 0); ctx.fill(); }
      else ctx.strokeRect(-19.5, ry - 3.2, 7, 6.4);
      ctx.fillStyle = P.ink; ctx.font = 'bold 8.5px Georgia, serif'; ctx.textAlign = 'left';
      ctx.fillText(g, -10, ry + 3);
      ctx.font = 'bold 12px "Courier New", monospace'; ctx.textAlign = 'center';
      ctx.fillText(d, 15, ry + 4);
    });
  } else if (glyph === 'ribbon') {
    ctx.strokeStyle = onLight ? '#33302A' : '#0E1114'; ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.moveTo(-15, 4);
    ctx.bezierCurveTo(-7, -9, 4, 9, 15, -4);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(239,227,196,0.5)'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-15, 2);
    ctx.bezierCurveTo(-7, -11, 4, 7, 15, -6);
    ctx.stroke();
    ctx.fillStyle = '#B8B0A0';
    ctx.beginPath(); ctx.arc(-15, 4, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(15, -4, 4.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawPickupFlight(ctx, s) {
  if (!s.pickup) return;
  const age = s.elapsed - s.pickup.at;
  if (age < 0 || age > 0.55) return;
  const i = s.inventory.indexOf(s.pickup.item);
  if (i < 0) return;
  const r = inventorySlotRect(i, s.inventory.length);
  const t = age / 0.55;
  const ease = 1 - Math.pow(1 - t, 3);
  const x = s.pickup.fromX + (r.x + r.w / 2 - s.pickup.fromX) * ease;
  const y = s.pickup.fromY + (r.y + 19 - s.pickup.fromY) * ease - Math.sin(t * Math.PI) * 40;
  ctx.save();
  ctx.globalAlpha = 0.35 + 0.65 * t;
  roundRect(ctx, x - 21, y - 17, 42, 34, 8);
  ctx.fillStyle = '#F7DFA8'; ctx.fill();
  ctx.strokeStyle = P.timerAmber; ctx.lineWidth = 2; ctx.stroke();
  drawItemGlyph(ctx, s.pickup.item, x, y, true);
  ctx.restore();
}

// Settlement: a slim inset strip under the top bar, ending well left
// of the door — the lit EXIT sign, the clock, the open door and the
// inventory all stay visible beside and behind it. The Play again
// button lives inside the strip's right end (input.js owns its click).
function drawSettlement(ctx, s) {
  const st = settlementStats(s);
  const x = 14, y = ROOM.hudHeight + 6, w = 880, h = 48;
  const strip = ctx.createLinearGradient(x, y, x + w, y);
  strip.addColorStop(0, 'rgba(16,44,34,0.97)');
  strip.addColorStop(0.7, 'rgba(30,58,44,0.97)');
  strip.addColorStop(1, 'rgba(110,76,28,0.97)');
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = strip; ctx.fill();
  ctx.strokeStyle = '#F0C86A'; ctx.lineWidth = 3; ctx.stroke();
  const hintWord = st.hints === 1 ? 'hint' : 'hints';
  text(ctx, `ESCAPED · ${st.time} · ${st.locks}/3 locks · ${st.hints} ${hintWord} · ${st.wrongTries} wrong tries`, x + 16, y + 33, 'bold 27px Georgia, serif', '#FFF3C4', 'left');
  roundRect(ctx, x + w - 208, y + 6, 192, 36, 9);
  ctx.fillStyle = '#2A6B5E'; ctx.fill();
  ctx.strokeStyle = '#F0C86A'; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, 'Play again  (R)', x + w - 112, y + 30, 'bold 17.5px Georgia, serif', '#FFF3C4', 'center');
}
