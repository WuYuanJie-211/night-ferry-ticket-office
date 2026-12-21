// Night Ferry Ticket Office — heads-up display.
// One job: timer pill, objective line, lock pips, inventory strip, hint
// button, message line and the escaped settlement panel.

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
  ctx.fillStyle = 'rgba(38,41,46,0.92)';
  ctx.fillRect(0, 0, 1280, ROOM.hudHeight);
  ctx.fillStyle = P.brass;
  ctx.fillRect(0, ROOM.hudHeight - 3, 1280, 3);
  // timer pill, top-left, amber mono
  roundRect(ctx, 16, 10, 118, 38, 19);
  ctx.fillStyle = '#2A2418'; ctx.fill();
  ctx.strokeStyle = P.timerAmber; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, '◷ ' + formatClock(s.elapsed), 75, 37, 'bold 22px "Courier New", monospace', P.timerAmber, 'center');
  // objective, top-centre serif
  text(ctx, objectiveFor(s), 640, 37, 'italic 19px Georgia, serif', P.paper, 'center');
  // padlock pips + counter, top-right
  const locks = [s.padlockOpen, s.boltOpen, s.dialBoltOpen];
  locks.forEach((open, i) => {
    const x = 1086 + i * 34, y = 14;
    ctx.strokeStyle = open ? '#9FD08A' : P.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (open) ctx.arc(x + 10, y + 10, 7, Math.PI * 0.85, Math.PI * 2.05);
    else ctx.arc(x + 10, y + 10, 7, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = open ? '#9FD08A' : P.brass;
    ctx.fillRect(x + 2, y + 10, 16, 13);
  });
  text(ctx, `${locksOpened(s)}/3 locks`, 1226, 37, 'bold 18px Georgia, serif', P.paper, 'center');
}

function drawHintButton(ctx, s, view) {
  if (!hintVisible(s)) return;
  const x = 1124, y = 62, w = 144, h = 48;
  roundRect(ctx, x, y, w, h, 24);
  ctx.fillStyle = view.focusId === 'hint' ? P.ferryLit : P.timerAmber;
  ctx.fill();
  ctx.strokeStyle = P.brassDark; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, 'HINT (H)', x + w / 2, y + 31, 'bold 19px Georgia, serif', '#2A2418', 'center');
}

// A taken hint stays on screen under the objective until the next state
// change clears it, so it can be read at leisure.
function drawHintText(ctx, s) {
  if (!s.hintText || s.escaped) return;
  ctx.font = 'italic 16px Georgia, serif';
  const w = Math.min(920, ctx.measureText(s.hintText).width + 36);
  roundRect(ctx, 640 - w / 2, 102, w, 32, 8);
  ctx.fillStyle = 'rgba(247,223,168,0.95)'; ctx.fill();
  ctx.strokeStyle = P.brassDark; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, s.hintText, 640, 124, 'italic 16px Georgia, serif', '#4A3A14', 'center');
}

// The message line sits beneath the objective, clear of the rug.
function drawMessage(ctx, s) {
  if (!s.message || s.escaped) return;
  const age = s.elapsed - s.messageAt;
  const alpha = age > 9 ? Math.max(0, 1 - (age - 9) / 2) : 1;
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '17px Georgia, serif';
  const w = Math.min(920, ctx.measureText(s.message).width + 36);
  roundRect(ctx, 640 - w / 2, 64, w, 34, 8);
  ctx.fillStyle = 'rgba(38,41,46,0.88)'; ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, s.message, 640, 87, '17px Georgia, serif', P.paper, 'center');
  ctx.restore();
}

export const SLOT = { w: 92, h: 52, gap: 10, y: 742 };

export function inventorySlotRect(i, count) {
  const total = count * SLOT.w + (count - 1) * SLOT.gap;
  const x0 = 640 - total / 2;
  return { x: x0 + i * (SLOT.w + SLOT.gap), y: SLOT.y, w: SLOT.w, h: SLOT.h };
}

function drawInventory(ctx, s) {
  ctx.fillStyle = 'rgba(38,41,46,0.95)';
  ctx.fillRect(0, ROOM.inventoryTop, 1280, 64);
  ctx.fillStyle = P.brass;
  ctx.fillRect(0, ROOM.inventoryTop, 1280, 3);
  text(ctx, `INVENTORY ${s.inventory.length}`, 24, 776, 'bold 15px Georgia, serif', P.paper);
  text(ctx, 'Tab + Enter works too · digits type on keypads', 1256, 776, '12px Georgia, serif', '#B9B2A0', 'right');
  s.inventory.forEach((item, i) => {
    const r = inventorySlotRect(i, s.inventory.length);
    const flying = s.pickup && s.pickup.item === item && s.elapsed - s.pickup.at < 0.55;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fillStyle = s.selected === item ? '#F7DFA8' : P.paper;
    ctx.fill();
    ctx.strokeStyle = s.selected === item ? P.timerAmber : P.brassDark;
    ctx.lineWidth = s.selected === item ? 3 : 1.5;
    ctx.stroke();
    if (!flying) drawItemGlyph(ctx, item, r.x + r.w / 2, r.y + 20);
    text(ctx, itemName(item), r.x + r.w / 2, r.y + 44, '11px Georgia, serif', '#33302A', 'center');
  });
  if (s.inventory.length === 0) {
    text(ctx, 'nothing found yet — search the room', 640, 776, 'italic 14px Georgia, serif', '#B9B2A0', 'center');
  }
}

export function drawItemGlyph(ctx, item, x, y) {
  ctx.save();
  ctx.translate(x, y);
  const glyph = ITEMS[item]?.glyph;
  if (glyph === 'key') {
    ctx.strokeStyle = item === 'padlockKey' ? '#8A6D2F' : P.brassDark;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-8, 0, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 2); ctx.lineTo(12, 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, 5); ctx.lineTo(9, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, 6); ctx.lineTo(13, 11); ctx.stroke();
  } else if (glyph === 'stub') {
    ctx.fillStyle = '#D9C8E8'; ctx.fillRect(-14, -8, 28, 16);
    ctx.strokeStyle = 'rgba(58,54,48,0.5)'; ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(4, -8); ctx.lineTo(4, 8); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = P.ink; ctx.font = 'bold 10px "Courier New", monospace'; ctx.textAlign = 'center';
    ctx.fillText(':10', -5, 4);
  } else if (glyph === 'page') {
    ctx.fillStyle = P.paper; ctx.fillRect(-10, -11, 20, 22);
    ctx.strokeStyle = P.paperShade; ctx.lineWidth = 1.5; ctx.strokeRect(-10, -11, 20, 22);
    ctx.strokeStyle = 'rgba(58,54,48,0.6)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-6, -5 + i * 6); ctx.lineTo(6, -5 + i * 6); ctx.stroke();
    }
  } else if (glyph === 'card') {
    // the routine card: three scrambled glyph rows (bell 7, gate 2,
    // lamp 4) — values without order, never a ready-made 4-7-2
    ctx.fillStyle = '#E8D9B0'; ctx.fillRect(-17, -12, 34, 24);
    ctx.strokeStyle = 'rgba(58,54,48,0.5)'; ctx.lineWidth = 1.5; ctx.strokeRect(-17, -12, 34, 24);
    const rows = [['bell', '7'], ['gate', '2'], ['lamp', '4']];
    rows.forEach(([g, d], i) => {
      const ry = -7 + i * 7;
      ctx.strokeStyle = P.brassDark; ctx.fillStyle = P.brassDark; ctx.lineWidth = 1.4;
      if (g === 'lamp') { ctx.beginPath(); ctx.arc(-9, ry, 2.4, 0, Math.PI * 2); ctx.fill(); }
      else if (g === 'bell') { ctx.beginPath(); ctx.arc(-9, ry + 1, 3, Math.PI, 0); ctx.fill(); }
      else ctx.strokeRect(-12, ry - 2.5, 6, 5);
      ctx.fillStyle = P.ink; ctx.font = 'bold 8px "Courier New", monospace'; ctx.textAlign = 'center';
      ctx.fillText(d, 5, ry + 2.5);
    });
  } else if (glyph === 'ribbon') {
    ctx.strokeStyle = '#33302A'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-14, 4);
    ctx.bezierCurveTo(-6, -8, 4, 8, 14, -4);
    ctx.stroke();
    ctx.fillStyle = '#B8B0A0';
    ctx.beginPath(); ctx.arc(-14, 4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(14, -4, 4, 0, Math.PI * 2); ctx.fill();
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
  const y = s.pickup.fromY + (r.y + 20 - s.pickup.fromY) * ease - Math.sin(t * Math.PI) * 40;
  ctx.save();
  ctx.globalAlpha = 0.35 + 0.65 * t;
  roundRect(ctx, x - 20, y - 16, 40, 32, 8);
  ctx.fillStyle = P.paper; ctx.fill();
  ctx.strokeStyle = P.timerAmber; ctx.lineWidth = 2; ctx.stroke();
  drawItemGlyph(ctx, s.pickup.item, x, y);
  ctx.restore();
}

// Settlement: a slim strip under the top bar — the room, the open door
// and the inventory all stay visible behind it.
function drawSettlement(ctx, s) {
  const st = settlementStats(s);
  const y = ROOM.hudHeight;
  ctx.fillStyle = 'rgba(38,41,46,0.94)';
  ctx.fillRect(0, y, 1280, 54);
  ctx.fillStyle = P.brass;
  ctx.fillRect(0, y + 52, 1280, 2);
  const hintWord = st.hints === 1 ? 'hint' : 'hints';
  text(ctx, `ESCAPED · ${st.time} · ${st.locks}/3 locks · ${st.hints} ${hintWord} · ${st.wrongTries} wrong tries`, 24, y + 37, 'bold 24px Georgia, serif', P.paper, 'left');
  roundRect(ctx, 1064, y + 9, 192, 36, 9);
  ctx.fillStyle = P.door; ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'Play again  (R)', 1160, y + 33, 'bold 16px Georgia, serif', P.paper, 'center');
}
