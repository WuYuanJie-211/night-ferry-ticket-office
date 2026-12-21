// Night Ferry Ticket Office — drawing the room itself.
// One job: paint the single-frame ticket office (wall, window, desk, plant,
// rug, cash chest, safe, door and the density props) from game state.

import { PALETTE as P, ROOM, CHAIN } from './config.js';
import { has, locksOpened } from './state.js';

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function box(ctx, x, y, w, h, fill, stroke, lw = 2) {
  rect(ctx, x, y, w, h, fill);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.strokeRect(x, y, w, h);
  }
}

function text(ctx, str, x, y, font, fill, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function shadow(ctx, x, y, w, h) {
  rect(ctx, x, y, w, h, P.shadow);
}

export function drawRoom(ctx, s, view) {
  drawWallAndFloor(ctx);
  drawWindow(ctx, s);
  drawPoster(ctx);
  drawTideChart(ctx);
  drawCalendar(ctx);
  drawTicketRack(ctx);
  drawWallBell(ctx);
  drawHangingLamp(ctx);
  drawCoat(ctx);
  drawDesk(ctx, s);
  drawSunShaft(ctx);
  drawPlant(ctx, s);
  drawMopBucket(ctx);
  drawRug(ctx);
  drawCashChest(ctx, s);
  drawSafe(ctx, s);
  drawCrates(ctx);
  drawDoor(ctx, s);
  drawKeypadOverlay(ctx, s);
  if (view.focusId) drawFocusRing(ctx, view.focusId);
}

function drawWallAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, ROOM.floorTop);
  wall.addColorStop(0, P.wallTop);
  wall.addColorStop(1, P.wallBottom);
  rect(ctx, 0, 0, 1280, ROOM.floorTop, wall);
  // wainscot line + skirting
  rect(ctx, 0, 596, 1280, 6, P.wallShade);
  rect(ctx, 0, 602, 1280, 38, '#BFA678');
  rect(ctx, 0, 632, 1280, 8, P.plank);
  // floor planks
  rect(ctx, 0, ROOM.floorTop, 1280, 96, P.floor);
  ctx.strokeStyle = P.plank;
  ctx.lineWidth = 2;
  for (let y = ROOM.floorTop + 24; y < 736; y += 24) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  for (let x = 60; x < 1280; x += 170) {
    ctx.beginPath(); ctx.moveTo(x, ROOM.floorTop); ctx.lineTo(x - 18, 736); ctx.stroke();
  }
  // wet grey-green shadow wash on the right half
  const wash = ctx.createLinearGradient(620, 0, 1280, 0);
  wash.addColorStop(0, 'rgba(44,56,50,0)');
  wash.addColorStop(1, 'rgba(44,56,50,0.16)');
  rect(ctx, 620, 0, 660, 736, wash);
}

// One narrow sun shaft from the window, falling across poster and desk.
function drawSunShaft(ctx) {
  ctx.save();
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = '#F2C98A';
  ctx.beginPath();
  ctx.moveTo(300, 106);
  ctx.lineTo(420, 106);
  ctx.lineTo(560, 640);
  ctx.lineTo(390, 640);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawWindow(ctx, s) {
  const w = ROOM.window;
  shadow(ctx, w.x + 8, w.y + 10, w.w, w.h);
  box(ctx, w.x, w.y, w.w, w.h, '#5C4229', '#3E2C18', 4);
  const ix = w.x + 14, iy = w.y + 14, iw = w.w - 28, ih = w.h - 28;
  // dawn sky
  const sky = ctx.createLinearGradient(0, iy, 0, iy + ih);
  sky.addColorStop(0, '#DCE9E4');
  sky.addColorStop(0.55, P.glass);
  sky.addColorStop(1, P.sea);
  rect(ctx, ix, iy, iw, ih, sky);
  // sea, bottom sixth
  const seaY = iy + ih - Math.round(ih / 6);
  rect(ctx, ix, seaY, iw, iy + ih - seaY, P.seaDeep);
  ctx.strokeStyle = 'rgba(242,236,224,0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const y = seaY + 8 + i * 9;
    ctx.beginPath();
    ctx.moveTo(ix + 18 + (i % 2) * 40, y);
    ctx.lineTo(ix + 120 + (i % 2) * 40, y);
    ctx.stroke();
  }
  // pier + lamp posts
  rect(ctx, ix + 10, seaY - 8, iw - 20, 8, '#4A3A28');
  for (const lx of [ix + 46, ix + iw - 70]) {
    rect(ctx, lx, seaY - 58, 5, 52, '#33302A');
    ctx.fillStyle = P.ferryLit;
    ctx.beginPath(); ctx.arc(lx + 2.5, seaY - 64, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#33302A'; ctx.lineWidth = 2; ctx.stroke();
  }
  // the night ferry: dark hull, one lit cabin window
  const fx = ix + 96, fy = seaY - 74;
  ctx.fillStyle = P.ferryHull;
  ctx.beginPath();
  ctx.moveTo(fx, fy + 52);
  ctx.lineTo(fx + 190, fy + 52);
  ctx.lineTo(fx + 172, fy + 72);
  ctx.lineTo(fx + 18, fy + 72);
  ctx.closePath(); ctx.fill();
  rect(ctx, fx + 34, fy + 20, 120, 32, P.ferryHull);
  rect(ctx, fx + 120, fy + 2, 18, 20, P.ferryHull); // funnel
  rect(ctx, fx + 86, fy + 28, 16, 14, P.ferryLit); // the one lit window
  ctx.strokeStyle = 'rgba(38,51,63,0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) ctx.strokeRect(fx + 44 + i * 22, fy + 28, 12, 12);
  // sash bars: four panes
  ctx.strokeStyle = '#5C4229';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(w.x + w.w / 2, w.y); ctx.lineTo(w.x + w.w / 2, w.y + w.h);
  ctx.moveTo(w.x, w.y + w.h / 2); ctx.lineTo(w.x + w.w, w.y + w.h / 2);
  ctx.stroke();
  // sill
  box(ctx, w.x - 6, w.y + w.h, w.w + 12, 14, '#6E5133', '#3E2C18', 2);
}

function drawPoster(ctx) {
  const p = ROOM.poster;
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
  ctx.rotate(-0.02);
  ctx.translate(-p.w / 2, -p.h / 2);
  // jagged tear: the right edge holds until the 21: row, then a torn
  // bite cuts through that row and takes the bottom corner with it
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(p.w - 10, 0);
  ctx.lineTo(p.w - 4, 26); ctx.lineTo(p.w - 12, 52); ctx.lineTo(p.w - 5, 80);
  ctx.lineTo(p.w - 11, 106); ctx.lineTo(p.w - 6, 124);
  ctx.lineTo(p.w - 34, 133); ctx.lineTo(p.w - 18, 144); ctx.lineTo(p.w - 42, 152);
  ctx.lineTo(p.w - 26, p.h);
  ctx.lineTo(0, p.h);
  ctx.closePath();
  ctx.fillStyle = P.paper; ctx.fill();
  ctx.strokeStyle = P.paperShade; ctx.lineWidth = 2; ctx.stroke();
  // pale torn fibres along the bite, paper-coloured, not a strip
  ctx.strokeStyle = 'rgba(226,216,196,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p.w - 6, 124);
  ctx.lineTo(p.w - 34, 133); ctx.lineTo(p.w - 18, 144); ctx.lineTo(p.w - 42, 152);
  ctx.lineTo(p.w - 26, p.h);
  ctx.stroke();
  // tape
  rect(ctx, 8, -6, 30, 12, 'rgba(224,200,140,0.75)');
  rect(ctx, p.w - 44, -6, 30, 12, 'rgba(224,200,140,0.75)');
  text(ctx, 'NIGHT FERRY', 10, 26, 'bold 17px Georgia, serif', P.rustDark);
  text(ctx, 'departures', 10, 44, 'italic 12px Georgia, serif', P.ink);
  const rows = ['19:40', '20:10', '20:40', '21:—'];
  rows.forEach((r, i) => {
    const y = 74 + i * 22;
    text(ctx, r, 12, y, i === 3 ? 'bold 20px "Courier New", monospace' : '18px "Courier New", monospace', i === 3 ? P.rustDark : P.ink);
    if (i < 3) text(ctx, '· pier 2', 66, y, '11px Georgia, serif', '#6B6252');
  });
  text(ctx, 'last boat', 10, p.h - 8, 'italic 11px Georgia, serif', P.rustDark);
  ctx.restore();
}

function drawTideChart(ctx) {
  const t = ROOM.tideChart;
  // wall-toned paper: a decoy, quieter than the torn poster
  box(ctx, t.x, t.y, t.w, t.h, '#E6D9BC', P.paperShade, 2);
  text(ctx, 'TIDE TABLE', t.x + 10, t.y + 20, 'bold 13px Georgia, serif', '#6B6252');
  ctx.strokeStyle = '#7A8B84'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const x = t.x + 10 + i * 5.4;
    const y = t.y + 62 - Math.sin(i / 3.8) * 20;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = P.paperShade; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(t.x + 10, t.y + 84 + i * 11); ctx.lineTo(t.x + t.w - 12, t.y + 84 + i * 11); ctx.stroke();
  }
  text(ctx, 'high water at dusk', t.x + 10, t.y + t.h - 6, 'italic 11px Georgia, serif', '#6B6252');
}

function drawCalendar(ctx) {
  const c = ROOM.calendar;
  // wall-toned paper, like the tide chart: the poster stays the bright sheet
  box(ctx, c.x, c.y, c.w, c.h, '#E6D9BC', P.paperShade, 2);
  rect(ctx, c.x, c.y, c.w, 26, P.wallShade);
  text(ctx, 'DEC', c.x + c.w / 2, c.y + 19, 'bold 15px Georgia, serif', '#4A3A14', 'center');
  ctx.fillStyle = '#6B6252';
  ctx.font = '11px "Courier New", monospace';
  ctx.textAlign = 'center';
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 7; col++) {
      const d = r * 7 + col + 1;
      if (d > 28) break;
      ctx.fillText(String(d), c.x + 12 + col * 13.5, c.y + 48 + r * 17);
    }
  }
  ctx.strokeStyle = '#8A6B4D'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(c.x + 12 + 1 * 13.5, c.y + 44 + 3 * 17, 8, 0, Math.PI * 2); ctx.stroke();
}

function drawTicketRack(ctx) {
  const r = ROOM.ticketRack;
  box(ctx, r.x, r.y, r.w, r.h, P.woodDark, '#3E2C18', 2);
  const cols = ['#D8C9A8', '#CFC4D4', '#BFCFC4', '#D8C4AC', '#C4CED8', '#D4BDBD'];
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 6; i++) {
      const x = r.x + 8 + i * 18, y = r.y + 10 + row * 40;
      box(ctx, x, y, 14, 30, cols[(i + row * 3) % 6], 'rgba(58,54,48,0.4)', 1);
      rect(ctx, x + 2, y + 4, 10, 3, 'rgba(58,54,48,0.35)');
      rect(ctx, x + 2, y + 10, 10, 2, 'rgba(58,54,48,0.25)');
    }
  }
  text(ctx, 'TICKETS', r.x + r.w / 2, r.y + r.h - 6, 'bold 11px Georgia, serif', P.paper, 'center');
}

function drawWallBell(ctx) {
  const b = ROOM.wallBell;
  box(ctx, b.x, b.y, b.w, b.h, P.woodDark, '#3E2C18', 2);
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.arc(b.x + b.w / 2, b.y + 26, 15, Math.PI, 0); ctx.fill();
  rect(ctx, b.x + b.w / 2 - 17, b.y + 26, 34, 5, P.brassDark);
  ctx.beginPath(); ctx.arc(b.x + b.w / 2, b.y + 34, 4, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'BELL', b.x + b.w / 2, b.y + b.h - 4, 'bold 9px Georgia, serif', P.paper, 'center');
}

function drawHangingLamp(ctx) {
  const l = ROOM.lamp;
  rect(ctx, l.x + l.w / 2 - 2, 0, 4, 62, '#33302A');
  ctx.fillStyle = '#3E5658';
  ctx.beginPath();
  ctx.moveTo(l.x, 96); ctx.lineTo(l.x + l.w, 96); ctx.lineTo(l.x + l.w - 12, 62); ctx.lineTo(l.x + 12, 62);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.ferryLit;
  ctx.beginPath(); ctx.arc(l.x + l.w / 2, 100, 9, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = P.ferryLit;
  ctx.beginPath();
  ctx.moveTo(l.x + 6, 104); ctx.lineTo(l.x + l.w - 6, 104); ctx.lineTo(l.x + l.w + 40, 300); ctx.lineTo(l.x - 40, 300);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawCoat(ctx) {
  const c = ROOM.coatHook;
  box(ctx, c.x, c.y, c.w, 14, P.woodDark, '#3E2C18', 2);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = P.brass;
    ctx.beginPath(); ctx.arc(c.x + 16 + i * 26, c.y + 16, 4, 0, Math.PI * 2); ctx.fill();
  }
  // keeper's coat on the middle hook
  ctx.fillStyle = '#46586B';
  ctx.beginPath();
  ctx.moveTo(c.x + 42, c.y + 18);
  ctx.lineTo(c.x + 60, c.y + 34); ctx.lineTo(c.x + 64, c.y + 150);
  ctx.lineTo(c.x + 50, c.y + 162); ctx.lineTo(c.x + 34, c.y + 162);
  ctx.lineTo(c.x + 20, c.y + 150); ctx.lineTo(c.x + 24, c.y + 34);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#33414F'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(c.x + 42, c.y + 30); ctx.lineTo(c.x + 42, c.y + 158); ctx.stroke();
  rect(ctx, c.x + 26, c.y + 96, 12, 10, '#33414F');
  rect(ctx, c.x + 46, c.y + 96, 12, 10, '#33414F');
  // flat cap on the left hook
  ctx.fillStyle = '#5C4A33';
  ctx.beginPath(); ctx.arc(c.x + 16, c.y + 30, 12, Math.PI, 0); ctx.fill();
  rect(ctx, c.x + 2, c.y + 30, 28, 4, '#5C4A33');
}

function drawDesk(ctx, s) {
  const d = ROOM.desk;
  shadow(ctx, d.x + 6, d.y + d.h - 6, d.w, 10);
  box(ctx, d.x, d.y + 26, d.w, d.h - 26, P.wood, P.woodDark, 3);
  box(ctx, d.x - 8, d.y, d.w + 16, 28, '#8A6B4D', P.woodDark, 3); // counter
  // brass nameplate on the desk front, clear of the logbook and the scrap
  box(ctx, d.x + 56, d.y + 34, 112, 16, P.brass, P.brassDark, 1.5);
  text(ctx, 'NIGHT FERRY', d.x + 112, d.y + 46, 'bold 11px Georgia, serif', '#4A3A14', 'center');
  // desk bell, left end
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.arc(d.x + 36, d.y - 2, 13, Math.PI, 0); ctx.fill();
  rect(ctx, d.x + 21, d.y - 2, 30, 4, P.brassDark);
  ctx.beginPath(); ctx.arc(d.x + 36, d.y - 16, 3.5, 0, Math.PI * 2); ctx.fill();
  // ticket stub dispenser + stacked tickets on the counter
  box(ctx, d.x + 62, d.y - 12, 34, 12, '#D9C8E8', 'rgba(58,54,48,0.4)', 1);
  drawLogbook(ctx, s);
  drawDeskDrawer(ctx, s);
  // drawer bank right side
  for (let i = 0; i < 2; i++) {
    box(ctx, d.x + 196, d.y + 48 + i * 52, 84, 42, '#6E5133', P.woodDark, 2);
    box(ctx, d.x + 226, d.y + 64 + i * 52, 24, 8, P.brass, P.brassDark, 1);
  }
}

function drawLogbook(ctx, s) {
  const l = ROOM.logbook;
  // open book: two cream pages, right page torn out (stub of paper remains)
  ctx.fillStyle = '#7A3B2E';
  ctx.fillRect(l.x - 4, l.y + 6, l.w + 8, l.h - 2);
  box(ctx, l.x, l.y, 62, l.h, P.paper, P.paperShade, 1.5);
  ctx.strokeStyle = 'rgba(58,54,48,0.55)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(l.x + 7, l.y + 13 + i * 10);
    ctx.bezierCurveTo(l.x + 22, l.y + 9 + i * 10, l.x + 36, l.y + 17 + i * 10, l.x + 55, l.y + 12 + i * 10);
    ctx.stroke();
  }
  // torn right side
  ctx.beginPath();
  ctx.moveTo(l.x + 62, l.y);
  ctx.lineTo(l.x + 84, l.y + 4); ctx.lineTo(l.x + 72, l.y + 16); ctx.lineTo(l.x + 88, l.y + 28);
  ctx.lineTo(l.x + 74, l.y + 40); ctx.lineTo(l.x + 84, l.y + l.h);
  ctx.lineTo(l.x + 62, l.y + l.h);
  ctx.closePath();
  ctx.fillStyle = '#EDE4D0'; ctx.fill();
  ctx.strokeStyle = P.paperShade; ctx.stroke();
  if (has(s, 'page')) {
    // the recovered page lying on the counter left of the book, clear of
    // the poster above, the nameplate below and the book itself, so both
    // smudged lines read cleanly at full size
    const px = 300, py = 442;
    box(ctx, px + 3, py + 3, 66, 40, P.shadow, null, 0);
    box(ctx, px, py, 66, 40, P.paper, P.paperShade, 1.5);
    if (s.pageCleared) {
      text(ctx, 'lamp 18:20', px + 6, py + 12, '10px Georgia, serif', P.ink);
      text(ctx, 'bell 19:00', px + 6, py + 23, '10px Georgia, serif', P.ink);
      text(ctx, 'gate 19:30', px + 6, py + 34, '10px Georgia, serif', P.ink);
    } else {
      text(ctx, 'the hour…', px + 6, py + 12, 'italic 10px Georgia, serif', P.ink);
      ctx.save();
      ctx.globalAlpha = 0.45; ctx.fillStyle = '#5A5348';
      ctx.fillRect(px + 5, py + 16, 56, 7);
      ctx.fillRect(px + 5, py + 25, 44, 7);
      ctx.restore();
      text(ctx, '…the stub', px + 6, py + 38, 'italic 10px Georgia, serif', P.ink);
    }
  }
}

function drawDeskDrawer(ctx, s) {
  const d = ROOM.deskDrawer;
  if (s.deskDrawerOpen) {
    box(ctx, d.x - 6, d.y + 8, d.w + 12, d.h, '#4E3A22', P.woodDark, 2);
    box(ctx, d.x, d.y + 16, d.w, d.h - 18, '#8A6B4D', P.woodDark, 2);
    text(ctx, 'empty — searched', d.x + d.w / 2, d.y + 44, 'italic 12px Georgia, serif', P.paper, 'center');
  } else {
    box(ctx, d.x, d.y, d.w, d.h, '#6E5133', P.woodDark, 2);
    // keyhole plate
    box(ctx, d.x + d.w / 2 - 11, d.y + 14, 22, 26, P.brass, P.brassDark, 1.5);
    ctx.fillStyle = '#2A2418';
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 24, 4, 0, Math.PI * 2); ctx.fill();
    rect(ctx, d.x + d.w / 2 - 2, d.y + 26, 4, 8, '#2A2418');
    box(ctx, d.x + d.w / 2 - 14, d.y + 46, 28, 7, P.brass, P.brassDark, 1);
  }
}

function drawPlant(ctx, s) {
  const p = ROOM.plant;
  // low stand
  box(ctx, p.x + 8, p.y + 118, p.w - 16, 10, P.woodDark, '#3E2C18', 2);
  rect(ctx, p.x + 16, p.y + 128, 8, 42, P.woodDark);
  rect(ctx, p.x + p.w - 24, p.y + 128, 8, 42, P.woodDark);
  // muted terracotta pot
  ctx.fillStyle = '#9C6650';
  ctx.beginPath();
  ctx.moveTo(p.x + 14, p.y + 74); ctx.lineTo(p.x + p.w - 14, p.y + 74);
  ctx.lineTo(p.x + p.w - 24, p.y + 118); ctx.lineTo(p.x + 24, p.y + 118);
  ctx.closePath(); ctx.fill();
  box(ctx, p.x + 10, p.y + 66, p.w - 20, 12, '#7E5040', '#7E5040', 1);
  // fern blades
  const cx = p.x + p.w / 2, cy = p.y + 68;
  const blades = [[-52, -58], [-34, -84], [-12, -96], [14, -92], [36, -80], [54, -54], [-44, -30], [46, -28]];
  ctx.lineCap = 'round';
  blades.forEach(([dx, dy], i) => {
    ctx.strokeStyle = i % 2 ? P.fern : P.fernDark;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + dx * 0.5, cy + dy * 0.7, cx + dx, cy + dy);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    for (let j = 1; j <= 3; j++) {
      const t = j / 4;
      const bx = cx + dx * t, by = cy + dy * t;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - 8, by + 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 8, by + 6); ctx.stroke();
    }
  });
  if (!s.potSearched) {
    // brass key glinting under the top leaf, in the sun shaft
    const kx = cx + 18, ky = cy + 2;
    ctx.save();
    ctx.translate(kx, ky); ctx.rotate(0.5);
    ctx.strokeStyle = P.brass; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, 3); ctx.lineTo(22, 10); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(17, 8); ctx.lineTo(19, 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(21, 10); ctx.lineTo(23, 16); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#FFF3C4';
    ctx.beginPath();
    ctx.moveTo(kx - 2, ky - 14); ctx.lineTo(kx + 2, ky - 4); ctx.lineTo(kx + 12, ky - 2); ctx.lineTo(kx + 2, ky + 2);
    ctx.lineTo(kx - 2, ky + 10); ctx.lineTo(kx - 4, ky + 1); ctx.lineTo(kx - 12, ky - 2); ctx.lineTo(kx - 4, ky - 4);
    ctx.closePath(); ctx.fill();
  }
}

function drawMopBucket(ctx) {
  const b = ROOM.mopBucket;
  ctx.fillStyle = '#7E8B8F';
  ctx.beginPath();
  ctx.moveTo(b.x + 6, b.y + 16); ctx.lineTo(b.x + b.w - 6, b.y + 16);
  ctx.lineTo(b.x + b.w - 12, b.y + b.h); ctx.lineTo(b.x + 12, b.y + b.h);
  ctx.closePath(); ctx.fill();
  rect(ctx, b.x + 2, b.y + 12, b.w - 4, 6, '#5F6B6F');
  ctx.strokeStyle = '#5F6B6F'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(b.x + b.w / 2, b.y + 14, b.w / 2 - 4, Math.PI, 0); ctx.stroke();
  // mop leaning
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(b.x + b.w - 6, b.y + 10); ctx.lineTo(b.x + b.w + 16, b.y - 62); ctx.stroke();
  ctx.strokeStyle = '#C9BCA0'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(b.x + b.w - 10 + i * 4, b.y + 10);
    ctx.lineTo(b.x + b.w - 14 + i * 4, b.y + 30);
    ctx.stroke();
  }
}

function drawRug(ctx) {
  const r = ROOM.rug;
  box(ctx, r.x, r.y, r.w, r.h, '#96604A', '#7E5040', 3);
  box(ctx, r.x + 12, r.y + 9, r.w - 24, r.h - 18, '#A06A50', '#7E5040', 2);
  ctx.strokeStyle = 'rgba(242,236,224,0.35)'; ctx.lineWidth = 2;
  for (let x = r.x + 30; x < r.x + r.w - 24; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, r.y + r.h / 2 - 8); ctx.lineTo(x + 9, r.y + r.h / 2); ctx.lineTo(x, r.y + r.h / 2 + 8); ctx.lineTo(x - 9, r.y + r.h / 2);
    ctx.closePath(); ctx.stroke();
  }
  // one lifted corner — the searchable tell
  ctx.fillStyle = '#7E5040';
  ctx.beginPath();
  ctx.moveTo(r.x + r.w - 4, r.y + r.h - 4);
  ctx.lineTo(r.x + r.w - 44, r.y + r.h - 4);
  ctx.lineTo(r.x + r.w - 4, r.y + r.h - 26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(44,56,50,0.35)';
  ctx.beginPath();
  ctx.moveTo(r.x + r.w - 44, r.y + r.h - 4);
  ctx.lineTo(r.x + r.w - 4, r.y + r.h - 26);
  ctx.lineTo(r.x + r.w - 30, r.y + r.h - 6);
  ctx.closePath(); ctx.fill();
}

function drawCashChest(ctx, s) {
  const c = ROOM.cashChest;
  shadow(ctx, c.x + 6, c.y + c.h - 4, c.w, 10);
  box(ctx, c.x, c.y, c.w, c.h, P.iron, P.ironDark, 3);
  box(ctx, c.x + 8, c.y + 8, c.w - 16, 30, '#31353B', P.ironDark, 2);
  text(ctx, 'CASH DRAWER', c.x + c.w / 2, c.y + 28, 'bold 14px Georgia, serif', '#C9CFD4', 'center');
  // keyhole plate above the keypad
  box(ctx, c.x + c.w / 2 - 12, c.y + 44, 24, 18, P.brass, P.brassDark, 1.5);
  ctx.fillStyle = '#2A2418';
  ctx.beginPath(); ctx.arc(c.x + c.w / 2, c.y + 53, 4, 0, Math.PI * 2); ctx.fill();
  if (s.cashOpen) {
    // the drawer jaw pulled visibly out of the chest, past its frame, so
    // the open state reads by shape at tile size; keypad spent above it
    drawKeypadGrid(ctx, c.x + 26, c.y + 70, s, false, true);
    box(ctx, c.x - 8, c.y + 164, c.w + 16, 24, '#31353B', P.ironDark, 2);
    box(ctx, c.x + 2, c.y + 168, c.w - 4, 16, '#4A4F56', P.ironDark, 1.5);
    text(ctx, 'open — emptied', c.x + c.w / 2, c.y + 180, 'italic 12px Georgia, serif', '#D8DDE2', 'center');
    box(ctx, c.x - 8, c.y + 188, c.w + 16, 10, P.steel, P.ironDark, 1.5);
  } else {
    drawKeypadGrid(ctx, c.x + 26, c.y + 70, s, true);
  }
}

// 3×4 cream backlit keypad, digits legible at 1280px. Returns nothing;
// keypad.js owns the hit geometry for presses.
export function drawKeypadGrid(ctx, x, y, s, lit, compact = false) {
  const kw = 34, kh = compact ? 20 : 24, gap = compact ? 4 : 6;
  const dim = s.elapsed < s.keypadDimUntil;
  // display
  const dw = kw * 3 + gap * 2;
  box(ctx, x, y - 30, dw, 22, dim ? '#3A4038' : '#20261F', '#10130F', 2);
  const shown = s.keypadTarget === 'cash' ? s.keypadEntry : '';
  text(ctx, shown.padEnd(4, '·').split('').join(' '), x + dw / 2, y - 13, 'bold 15px "Courier New", monospace', dim ? '#7A8474' : '#B8E6A0', 'center');
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'];
  labels.forEach((lab, i) => {
    const kx = x + (i % 3) * (kw + gap);
    const ky = y + Math.floor(i / 3) * (kh + gap);
    const pressed = s.press && s.press.id === `cashKey-${lab}` && s.elapsed - s.press.at < 0.18;
    box(ctx, kx, ky + (pressed ? 2 : 0), kw, kh, lit ? '#F2ECE0' : '#CFC8B8', '#8A8272', 1.5);
    text(ctx, lab, kx + kw / 2, ky + (pressed ? 2 : 0) + (compact ? 15 : 17), 'bold 15px "Courier New", monospace', '#33302A', 'center');
  });
}

function drawSafe(ctx, s) {
  const f = ROOM.safe;
  shadow(ctx, f.x + 6, f.y + f.h - 4, f.w, 10);
  box(ctx, f.x, f.y, f.w, f.h, P.steel, P.steelDark, 3);
  box(ctx, f.x + 10, f.y + 10, f.w - 20, f.h - 20, '#7C888F', P.steelDark, 2);
  text(ctx, 'SAFE', f.x + f.w / 2, f.y + 32, 'bold 15px Georgia, serif', '#E8ECEE', 'center');
  // three glyph index windows: large amber digits, the same amber for
  // every digit — the windows never reveal whether a digit is right
  const glyphs = ['LAMP', 'BELL', 'GATE'];
  glyphs.forEach((g, i) => {
    const wx = f.x + 22 + i * 54, wy = f.y + 44;
    drawGlyph(ctx, g, wx + 22, wy + 10);
    text(ctx, g, wx + 22, wy + 32, 'bold 10px Georgia, serif', '#E8ECEE', 'center');
    const d = s.dial[i];
    box(ctx, wx, wy + 38, 44, 36, '#20261F', '#10130F', 2);
    text(ctx, d === null ? '—' : String(d), wx + 22, wy + 65, 'bold 26px "Courier New", monospace', P.ferryLit, 'center');
  });
  if (s.safeOpen) {
    // the opened cavity sits behind the rings, which stay readable
    box(ctx, f.x + 24, f.y + 122, f.w - 48, 62, '#2E3438', '#1C2023', 2);
    text(ctx, 'open — empty', f.x + f.w / 2, f.y + 176, 'italic 12px Georgia, serif', '#C9CFD4', 'center');
  }
  // brass three-ring dial
  const cx = f.x + f.w / 2, cy = f.y + 152;
  [40, 30, 20].forEach((r, i) => {
    ctx.fillStyle = i % 2 ? P.brassDark : P.brass;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6E5518'; ctx.lineWidth = 2; ctx.stroke();
    const d = s.dial[i];
    const ang = d === null ? -Math.PI / 2 : -Math.PI / 2 + d * (Math.PI * 2 / 10);
    ctx.strokeStyle = '#4A3A14'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * (r - 8), cy + Math.sin(ang) * (r - 8));
    ctx.lineTo(cx + Math.cos(ang) * (r - 1), cy + Math.sin(ang) * (r - 1));
    ctx.stroke();
  });
  ctx.fillStyle = '#4A3A14';
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  // handle: plain brass whether the rings are set or not — only pulling
  // it reveals whether the routine was followed
  box(ctx, cx - 22, f.y + 196, 44, 16, P.brass, P.brassDark, 2);
}

function drawGlyph(ctx, glyph, x, y) {
  ctx.save();
  ctx.strokeStyle = P.brass; ctx.fillStyle = P.brass; ctx.lineWidth = 2;
  if (glyph === 'LAMP') {
    ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 8, y - 8); ctx.lineTo(x + 8, y - 8); ctx.stroke();
  } else if (glyph === 'BELL') {
    ctx.beginPath(); ctx.arc(x, y + 2, 7, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 8, y + 2); ctx.lineTo(x + 8, y + 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y + 6, 2, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeRect(x - 7, y - 7, 14, 14);
    ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 7); ctx.stroke();
  }
  ctx.restore();
}

function drawCrates(ctx) {
  // stacked on top of the safe, clear of the dial and the door
  const c = ROOM.crates;
  box(ctx, c.x, c.y + 20, 72, 28, '#9A7A52', P.woodDark, 2);
  box(ctx, c.x + 48, c.y, 66, 26, '#8A6B4D', P.woodDark, 2);
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(c.x, c.y + 20); ctx.lineTo(c.x + 72, c.y + 48); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(c.x + 48, c.y); ctx.lineTo(c.x + 114, c.y + 26); ctx.stroke();
  text(ctx, 'FRAGILE', c.x + 81, c.y + 17, 'bold 10px Georgia, serif', '#4A3A24', 'center');
  // a rope coil with visible winding, lying on the lower crate's left end
  const rx = c.x + 20, ry = c.y + 34;
  ctx.strokeStyle = '#8A6B4D'; ctx.lineWidth = 3;
  for (const r of [13, 9, 5]) {
    ctx.beginPath(); ctx.ellipse(rx, ry, r, r * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = '#6E5133'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rx + 12, ry + 4);
  ctx.quadraticCurveTo(rx + 26, ry + 10, rx + 34, ry + 6);
  ctx.stroke();
}

function drawDoor(ctx, s) {
  const d = ROOM.door;
  shadow(ctx, d.x + 8, d.y + 8, d.w, d.h);
  box(ctx, d.x - 8, d.y - 8, d.w + 16, d.h + 8, '#5C4229', '#3E2C18', 3);
  let lockShift = 0;
  if (s.escaped) {
    // standing open: the door has swung toward the viewer, foreshortened
    // on the left of the doorway with its bolts still mounted on it,
    // dawn light spilling through the rest of the opening
    const dawn = ctx.createLinearGradient(d.x + 120, 0, d.x + d.w, 0);
    dawn.addColorStop(0, P.dawn);
    dawn.addColorStop(1, '#F2C98A');
    rect(ctx, d.x + 120, d.y, d.w - 120, d.h, dawn);
    box(ctx, d.x, d.y, 124, d.h, P.door, P.doorDark, 3);
    box(ctx, d.x + 118, d.y, 8, d.h, P.doorDark, null, 0); // door edge
    lockShift = -52;
  } else if (locksOpened(s) === 3) {
    // ajar: dawn light spills through the gap
    const gap = 14;
    const dawn = ctx.createLinearGradient(d.x, 0, d.x + gap + 60, 0);
    dawn.addColorStop(0, P.dawn);
    dawn.addColorStop(1, 'rgba(247,223,168,0)');
    rect(ctx, d.x, d.y, gap + 60, d.h, dawn);
    box(ctx, d.x + gap, d.y, d.w - gap, d.h, P.door, P.doorDark, 3);
    drawDoorPanels(ctx, d.x + gap, d.y, d.w - gap, d.h);
  } else {
    box(ctx, d.x, d.y, d.w, d.h, P.door, P.doorDark, 3);
    drawDoorPanels(ctx, d.x, d.y, d.w, d.h);
  }
  drawLock1(ctx, s, lockShift);
  drawBoltLock(ctx, s, lockShift);
  drawLock3(ctx, s, lockShift);
  text(ctx, s.escaped ? 'OUT — pier 2 →' : 'EXIT', s.escaped ? d.x + 62 : d.x + d.w / 2, d.y + d.h - 14, 'bold 13px Georgia, serif', P.dawn, 'center');
}

function drawDoorPanels(ctx, x, y, w, h) {
  ctx.strokeStyle = P.doorDark; ctx.lineWidth = 3;
  ctx.strokeRect(x + 22, y + 26, w - 44, 170);
  ctx.strokeRect(x + 22, y + 220, w - 44, 150);
  ctx.strokeRect(x + 22, y + 396, w - 44, 120);
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.arc(x + w - 30, y + 300, 8, 0, Math.PI * 2); ctx.fill();
}

function boltPlate(ctx, x, y, n, label) {
  box(ctx, x, y, 112, 20, P.brass, P.brassDark, 1.5);
  text(ctx, `${n} · ${label}`, x + 56, y + 15, 'bold 11px Georgia, serif', '#4A3A14', 'center');
}

function drawLock1(ctx, s, dx = 0) {
  const x = 1072 + dx, y = 128;
  boltPlate(ctx, x, y, 1, 'PADLOCK');
  // hasp
  box(ctx, x + 6, y + 26, 100, 14, P.steelDark, '#2E3438', 2);
  if (s.padlockOpen) {
    // padlock hanging open on its shackle from the left staple, body
    // dropped and swung clear — a shape change that reads at tile size
    ctx.save();
    ctx.translate(x + 18, y + 40);
    ctx.rotate(0.35);
    ctx.strokeStyle = P.brass; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, 13, Math.PI * 0.75, Math.PI * 2.15); ctx.stroke();
    box(ctx, -15, 10, 30, 28, P.brass, P.brassDark, 2);
    ctx.fillStyle = '#2A2418';
    ctx.beginPath(); ctx.arc(0, 22, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    text(ctx, 'OPEN', x + 76, y + 70, 'bold 14px Georgia, serif', '#9FD08A', 'center');
  } else {
    ctx.strokeStyle = P.brass; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x + 56, y + 54, 14, Math.PI, 0); ctx.stroke();
    box(ctx, x + 38, y + 54, 36, 30, P.brass, P.brassDark, 2);
    ctx.fillStyle = '#2A2418';
    ctx.beginPath(); ctx.arc(x + 56, y + 66, 4.5, 0, Math.PI * 2); ctx.fill();
    rect(ctx, x + 54, y + 68, 4, 8, '#2A2418');
  }
}

// Lock 2: a keyed bolt — brass keyway, sliding bolt bar, no digit grid.
function drawBoltLock(ctx, s, dx = 0) {
  const x = 1064 + dx, y = 292;
  boltPlate(ctx, x + 8, y, 2, 'BOLT');
  box(ctx, x, y + 26, 128, 102, P.iron, P.ironDark, 2);
  // bolt bar: shot across when locked, slid back when open
  const bx = s.boltOpen ? x + 10 : x + 34;
  box(ctx, bx, y + 44, 84, 18, P.steel, P.ironDark, 2);
  box(ctx, x + 10, y + 40, 14, 26, P.steelDark, '#2E3438', 1.5);
  box(ctx, x + 104, y + 40, 14, 26, P.steelDark, '#2E3438', 1.5);
  // keyway escutcheon
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.arc(x + 64, y + 88, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = P.brassDark; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#2A2418';
  ctx.beginPath(); ctx.arc(x + 64, y + 84, 4.5, 0, Math.PI * 2); ctx.fill();
  rect(ctx, x + 61.5, y + 86, 5, 10, '#2A2418');
  if (s.boltOpen) {
    text(ctx, 'OPEN', x + 64, y + 122, 'bold 14px Georgia, serif', '#9FD08A', 'center');
  } else {
    text(ctx, 'key', x + 64, y + 122, 'bold 11px Georgia, serif', P.dawn, 'center');
  }
}

// Lock 3: the door dial bolt — three ring windows and a pull bar. The
// windows sit at x=1080+i*34, y=490, 30×26 (keypad.js owns the clicks).
function drawLock3(ctx, s, dx = 0) {
  const x = 1072 + dx, y = 462;
  boltPlate(ctx, x, y, 3, 'DIAL');
  box(ctx, x, y + 24, 112, 88, P.iron, P.ironDark, 2);
  const glyphs = ['LAMP', 'BELL', 'GATE'];
  glyphs.forEach((g, i) => {
    const wx = 1080 + dx + i * 34, wy = 490;
    const d = s.doorDial[i];
    box(ctx, wx, wy, 30, 26, s.boltOpen ? '#20261F' : '#2E3438', '#10130F', 1.5);
    text(ctx, d === null ? '—' : String(d), wx + 15, wy + 20, 'bold 17px "Courier New", monospace', s.boltOpen ? P.ferryLit : '#8A948C', 'center');
    text(ctx, g, wx + 15, wy + 36, 'bold 7px Georgia, serif', '#C9CFD4', 'center');
  });
  // pull bar: slid when the bolt is drawn
  const px = s.dialBoltOpen ? x + 14 : x + 26;
  box(ctx, px, y + 82, 60, 12, s.dialBoltOpen ? '#9FD08A' : P.brass, P.brassDark, 1.5);
  text(ctx, s.dialBoltOpen ? 'OPEN' : s.boltOpen ? 'pull' : 'pinned', x + 56, y + 78, 'bold 10px Georgia, serif', s.dialBoltOpen ? '#9FD08A' : P.dawn, 'center');
}

function drawKeypadOverlay(ctx, s) {
  if (!s.keypadTarget) return;
  // a slim prompt strip so the player knows digits are being typed
  box(ctx, 490, 614, 300, 30, 'rgba(38,41,46,0.88)', P.brass, 2);
  text(ctx, 'Cash drawer — type 4 digits (Esc to step back)', 640, 634, 'bold 13px Georgia, serif', P.paper, 'center');
}

function drawFocusRing(ctx, id) {
  // imported lazily to avoid a cycle: HOTSPOTS geometry is static
  const rects = {
    poster: ROOM.poster, logbook: ROOM.logbook, deskDrawer: ROOM.deskDrawer,
    plant: ROOM.plant, rug: ROOM.rug,
    cashKeypad: { x: 632, y: 518, w: 114, h: 114 },
    safeDial: { x: 816, y: 470, w: 156, h: 96 },
    safeHandle: { x: 872, y: 580, w: 44, h: 34 },
    lock1: { x: 1072, y: 128, w: 112, h: 92 },
    lock2: { x: 1064, y: 292, w: 128, h: 128 },
    doorDial: { x: 1072, y: 490, w: 112, h: 54 },
    lock3: { x: 1072, y: 544, w: 112, h: 30 },
    door: ROOM.door,
    hint: { x: 1124, y: 62, w: 144, h: 48 },
  };
  const r = rects[id];
  if (!r) return;
  ctx.strokeStyle = P.timerAmber;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 5]);
  ctx.strokeRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
  ctx.setLineDash([]);
}
