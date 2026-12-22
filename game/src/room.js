// Night Ferry Ticket Office — drawing the room itself.
// One job: paint the single-frame ticket office from game state. v2 visual
// rebuild: deep teal night boards, dark stained wood with grain, warm amber
// lamplight against a moonlit window, and a dense wall of labeled props —
// clock, tide chart, calendar, painting, ticket rack, gauges, bookshelf —
// so the room reads as a keeper's office at thumbnail size. The clue chain
// and every hotspot geometry are unchanged from v1; only the paint moved.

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

// Deterministic pseudo-random stream: grain, stars and rain land in the
// same place every frame, so staged screenshots are byte-stable.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

// Wood grain: long wavy streaks clipped to the board, darker than the base.
function grain(ctx, x, y, w, h, dark, vertical, seed, lines = 7) {
  const r = rng(seed);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.strokeStyle = dark;
  for (let i = 0; i < lines; i++) {
    ctx.globalAlpha = 0.10 + r() * 0.16;
    ctx.lineWidth = 1 + r() * 1.6;
    ctx.beginPath();
    if (vertical) {
      const gx = x + r() * w;
      ctx.moveTo(gx, y - 4);
      ctx.bezierCurveTo(gx + (r() - 0.5) * 7, y + h * 0.33, gx + (r() - 0.5) * 7, y + h * 0.66, gx + (r() - 0.5) * 5, y + h + 4);
    } else {
      const gy = y + r() * h;
      ctx.moveTo(x - 4, gy);
      ctx.bezierCurveTo(x + w * 0.33, gy + (r() - 0.5) * 6, x + w * 0.66, gy + (r() - 0.5) * 6, x + w + 4, gy + (r() - 0.5) * 4);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// A soft radial pool of lamplight — v5 runs it warmer and stronger so
// every prop group sits in its own pool and nothing reads murky.
function glow(ctx, cx, cy, radius, alpha) {
  const a = Math.min(0.85, alpha * 1.45);
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  g.addColorStop(0, `rgba(255,214,150,${a})`);
  g.addColorStop(0.55, `rgba(255,196,116,${a * 0.42})`);
  g.addColorStop(1, 'rgba(255,196,116,0)');
  rect(ctx, cx - radius, cy - radius, radius * 2, radius * 2, g);
}

export function drawRoom(ctx, s, view) {
  drawWallAndFloor(ctx);
  drawWindow(ctx, s);
  drawPoster(ctx);
  drawPainting(ctx);
  drawClock(ctx);
  drawTideChart(ctx);
  drawCalendar(ctx);
  drawTicketRack(ctx);
  drawWallBell(ctx);
  drawNoticeBoard(ctx);
  drawPipesAndGauges(ctx);
  drawCoat(ctx);
  drawBookshelf(ctx);
  drawDesk(ctx, s);
  drawPlant(ctx, s);
  drawMopBucket(ctx);
  drawRug(ctx);
  drawFloorProps(ctx);
  drawCashChest(ctx, s);
  drawSafe(ctx, s);
  drawCrates(ctx);
  drawDoor(ctx, s);
  drawHangingLamp(ctx);
  drawLightAndVignette(ctx, s);
  drawKeypadOverlay(ctx, s);
  if (view.focusId) drawFocusRing(ctx, view.focusId);
}

function drawWallAndFloor(ctx) {
  // vertical night-teal boards, each a slightly different depth of teal
  const r = rng(1911);
  for (let x = 0; x < 1280; x += 64) {
    const t = r();
    rect(ctx, x, 0, 64, ROOM.floorTop, t > 0.66 ? '#2E525A' : t > 0.33 ? '#27464E' : '#203C44');
    grain(ctx, x, 0, 64, ROOM.floorTop, '#0C2026', true, 400 + x, 5);
    rect(ctx, x, 0, 2, ROOM.floorTop, 'rgba(4,12,14,0.45)');
    rect(ctx, x + 2, 0, 1, ROOM.floorTop, 'rgba(191,216,210,0.12)');
  }
  // lamplight falloff: warm at the top, only a breath darker at the floor
  const fall = ctx.createLinearGradient(0, 0, 0, ROOM.floorTop);
  fall.addColorStop(0, 'rgba(255,196,110,0.13)');
  fall.addColorStop(0.6, 'rgba(255,196,110,0.03)');
  fall.addColorStop(1, 'rgba(2,8,10,0.14)');
  rect(ctx, 0, 0, 1280, ROOM.floorTop, fall);
  // picture rail + wainscot of dark stained wood
  rect(ctx, 0, 70, 1280, 5, P.woodDark);
  rect(ctx, 0, 75, 1280, 2, 'rgba(217,169,78,0.25)');
  rect(ctx, 0, 556, 1280, 7, P.woodDark);
  rect(ctx, 0, 556, 1280, 2, 'rgba(217,169,78,0.22)');
  rect(ctx, 0, 563, 1280, 77, P.wainscot);
  grain(ctx, 0, 563, 1280, 77, '#120A04', false, 77, 10);
  ctx.strokeStyle = 'rgba(10,5,2,0.7)';
  ctx.lineWidth = 2;
  for (let x = 24; x < 1280; x += 118) ctx.strokeRect(x, 574, 94, 54);
  rect(ctx, 0, 632, 1280, 8, '#170D05');
  // floorboards in shallow perspective, warm where the lamp pool falls
  const rows = [[640, 22], [662, 26], [688, 24], [712, 24]];
  rows.forEach(([y, h], i) => {
    rect(ctx, 0, y, 1280, h, i % 2 ? '#4E3822' : '#5A422A');
    grain(ctx, 0, y, 1280, h, '#170D05', false, 900 + i * 31, 6);
    rect(ctx, 0, y, 1280, 2, 'rgba(8,4,1,0.8)');
    ctx.strokeStyle = 'rgba(8,4,1,0.65)';
    ctx.lineWidth = 2;
    for (let x = 90 + i * 150; x < 1280; x += 300) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 14, y + h); ctx.stroke();
    }
  });
  const pool = ctx.createRadialGradient(640, 690, 40, 640, 690, 620);
  pool.addColorStop(0, 'rgba(255,196,110,0.30)');
  pool.addColorStop(1, 'rgba(255,196,110,0)');
  rect(ctx, 0, ROOM.floorTop, 1280, 96, pool);
}

function drawWindow(ctx, s) {
  const w = ROOM.window;
  shadow(ctx, w.x + 10, w.y + 12, w.w, w.h);
  box(ctx, w.x, w.y, w.w, w.h, P.woodDark, '#170D05', 4);
  grain(ctx, w.x, w.y, w.w, 14, '#0E0702', false, 51, 4);
  const ix = w.x + 14, iy = w.y + 14, iw = w.w - 28, ih = w.h - 28;
  ctx.save();
  ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip();
  // night sky over the harbour
  const sky = ctx.createLinearGradient(0, iy, 0, iy + ih);
  sky.addColorStop(0, '#0C2A3E');
  sky.addColorStop(0.55, '#1A4658');
  sky.addColorStop(0.78, '#2A5E6A');
  sky.addColorStop(1, P.seaDeep);
  rect(ctx, ix, iy, iw, ih, sky);
  // stars
  const r = rng(4211);
  for (let i = 0; i < 90; i++) {
    const sx = ix + r() * iw, sy = iy + r() * ih * 0.62;
    ctx.globalAlpha = 0.25 + r() * 0.7;
    rect(ctx, sx, sy, r() > 0.85 ? 2.4 : 1.4, r() > 0.85 ? 2.4 : 1.4, '#DCE9E4');
  }
  ctx.globalAlpha = 1;
  // moon with halo and craters, upper left pane — the window's hero,
  // big enough to anchor the cover at tile size
  const mx = ix + 76, my = iy + 70;
  const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 128);
  halo.addColorStop(0, 'rgba(235,245,238,0.55)');
  halo.addColorStop(0.5, 'rgba(220,233,228,0.22)');
  halo.addColorStop(1, 'rgba(220,233,228,0)');
  rect(ctx, mx - 128, my - 128, 256, 256, halo);
  ctx.fillStyle = '#F4F8EE';
  ctx.beginPath(); ctx.arc(mx, my, 38, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(157,179,172,0.45)';
  for (const [dx, dy, cr] of [[-11, -8, 8], [12, 6, 6], [-3, 17, 4.5], [18, -15, 4]]) {
    ctx.beginPath(); ctx.arc(mx + dx, my + dy, cr, 0, Math.PI * 2); ctx.fill();
  }
  // far headland with a lighthouse blink
  ctx.fillStyle = '#0A1E28';
  ctx.beginPath();
  ctx.moveTo(ix, iy + ih * 0.66);
  ctx.lineTo(ix + 120, iy + ih * 0.58);
  ctx.lineTo(ix + 210, iy + ih * 0.66);
  ctx.lineTo(ix, iy + ih * 0.72);
  ctx.closePath(); ctx.fill();
  rect(ctx, ix + 96, iy + ih * 0.58 - 26, 9, 28, '#0A1E28');
  ctx.fillStyle = P.ferryLit;
  ctx.beginPath(); ctx.arc(ix + 100.5, iy + ih * 0.58 - 30, 3.4, 0, Math.PI * 2); ctx.fill();
  glow(ctx, ix + 100, iy + ih * 0.58 - 30, 26, 0.35);
  // the sea, with a moon-glitter path
  const seaY = iy + ih - 58;
  rect(ctx, ix, seaY, iw, iy + ih - seaY, P.seaDeep);
  const r2 = rng(733);
  for (let i = 0; i < 46; i++) {
    const gx = mx - 46 + r2() * 92;
    const gy = seaY + 4 + r2() * 50;
    ctx.globalAlpha = 0.18 + r2() * 0.5;
    rect(ctx, gx, gy, 5 + r2() * 15, 1.8, '#BFD8D2');
  }
  for (let i = 0; i < 26; i++) {
    ctx.globalAlpha = 0.10 + r2() * 0.22;
    rect(ctx, ix + r2() * iw, seaY + 3 + r2() * 52, 8 + r2() * 22, 1.6, '#7FA8A0');
  }
  ctx.globalAlpha = 1;
  // the night ferry at pier 2: black hull, a row of lit cabin windows,
  // funnel smoke drifting left
  const fx = ix + 118, fy = seaY - 86;
  ctx.fillStyle = 'rgba(157,179,172,0.20)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(fx + 168 - i * 26, fy - 14 - i * 9, 13 + i * 5, 7 + i * 2.4, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = P.ferryHull;
  ctx.beginPath();
  ctx.moveTo(fx, fy + 56);
  ctx.lineTo(fx + 218, fy + 56);
  ctx.lineTo(fx + 196, fy + 82);
  ctx.lineTo(fx + 22, fy + 82);
  ctx.closePath(); ctx.fill();
  rect(ctx, fx + 30, fy + 22, 150, 34, P.ferryHull);
  rect(ctx, fx + 52, fy + 4, 96, 20, P.ferryHull);
  rect(ctx, fx + 158, fy - 8, 17, 34, P.ferryHull); // funnel
  rect(ctx, fx + 158, fy - 8, 17, 7, '#5C4023');
  rect(ctx, fx + 40, fy - 22, 4, 46, P.ferryHull); // mast
  // moonlit rim along the hull and cabin roofs so the silhouette lifts
  rect(ctx, fx, fy + 55, 218, 2.4, 'rgba(220,233,228,0.55)');
  rect(ctx, fx + 30, fy + 21, 150, 2, 'rgba(220,233,228,0.4)');
  rect(ctx, fx + 52, fy + 3, 96, 2, 'rgba(220,233,228,0.4)');
  ctx.fillStyle = P.ferryLit;
  ctx.beginPath(); ctx.arc(fx + 42, fy - 26, 4.2, 0, Math.PI * 2); ctx.fill();
  glow(ctx, fx + 42, fy - 26, 22, 0.4);
  for (let i = 0; i < 6; i++) {
    const lit = i !== 4;
    rect(ctx, fx + 41 + i * 23, fy + 30, 15, 18, lit ? P.ferryLit : '#12262E');
    if (lit) glow(ctx, fx + 48 + i * 23, fy + 39, 24, 0.42);
  }
  for (let i = 0; i < 4; i++) rect(ctx, fx + 61 + i * 23, fy + 8, 13, 13, i === 1 ? '#12262E' : P.ferryLit);
  text(ctx, 'S.S. KESTREL', fx + 18, fy + 74, 'bold 10.5px Georgia, serif', 'rgba(250,240,210,0.9)', 'center');
  // pier deck and two gas lamps in the near ground
  rect(ctx, ix, seaY + 34, iw, 24, '#0A1418');
  for (let x = ix + 8; x < ix + iw; x += 34) rect(ctx, x, seaY + 34, 3, 24, 'rgba(157,179,172,0.13)');
  for (const lx of [ix + 40, ix + iw - 52]) {
    rect(ctx, lx, seaY - 34, 5, 70, '#05090C');
    ctx.fillStyle = P.ferryLit;
    ctx.beginPath(); ctx.arc(lx + 2.5, seaY - 42, 9.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#05090C'; ctx.lineWidth = 2; ctx.stroke();
    glow(ctx, lx + 2.5, seaY - 42, 62, 0.5);
    rect(ctx, lx - 4, seaY - 58, 13, 5, '#05090C');
  }
  // rain on the glass: fine diagonal streaks, brighter where lamps catch
  const r3 = rng(99);
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 52; i++) {
    const rx = ix + r3() * iw, ry = iy + r3() * ih;
    ctx.strokeStyle = `rgba(191,216,210,${0.10 + r3() * 0.22})`;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 15 + r3() * 14); ctx.stroke();
  }
  // a cold sheen across the panes
  ctx.globalAlpha = 0.055;
  ctx.fillStyle = '#DCE9E4';
  ctx.beginPath();
  ctx.moveTo(ix + 60, iy); ctx.lineTo(ix + 190, iy); ctx.lineTo(ix + 40, iy + ih); ctx.lineTo(ix - 60, iy + ih);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
  // sash bars: four panes, dark wood with a worn edge
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(w.x + w.w / 2, w.y); ctx.lineTo(w.x + w.w / 2, w.y + w.h);
  ctx.moveTo(w.x, w.y + w.h / 2); ctx.lineTo(w.x + w.w, w.y + w.h / 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(217,169,78,0.20)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(w.x + w.w / 2 - 5, w.y); ctx.lineTo(w.x + w.w / 2 - 5, w.y + w.h);
  ctx.moveTo(w.x, w.y + w.h / 2 - 5); ctx.lineTo(w.x + w.w, w.y + w.h / 2 - 5);
  ctx.stroke();
  // sill with a stub stack and a small succulent the poster does not cover
  box(ctx, w.x - 6, w.y + w.h, w.w + 12, 15, P.wood, '#170D05', 2);
  grain(ctx, w.x - 6, w.y + w.h, w.w + 12, 15, '#170D05', false, 61, 3);
  box(ctx, w.x + 26, w.y + w.h - 12, 44, 12, '#C9B68E', 'rgba(46,42,32,0.5)', 1);
  box(ctx, w.x + 30, w.y + w.h - 20, 38, 9, '#D9C8A8', 'rgba(46,42,32,0.5)', 1);
  ctx.fillStyle = '#7E5040';
  ctx.beginPath();
  ctx.moveTo(w.x + 96, w.y + w.h - 16); ctx.lineTo(w.x + 122, w.y + w.h - 16);
  ctx.lineTo(w.x + 118, w.y + w.h); ctx.lineTo(w.x + 100, w.y + w.h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.fern; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (const dx of [-9, -3, 4, 10]) {
    ctx.beginPath();
    ctx.moveTo(w.x + 109, w.y + w.h - 15);
    ctx.quadraticCurveTo(w.x + 109 + dx, w.y + w.h - 30, w.x + 109 + dx * 1.5, w.y + w.h - 36);
    ctx.stroke();
  }
}

function drawPoster(ctx) {
  const p = ROOM.poster;
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
  ctx.rotate(-0.02);
  ctx.translate(-p.w / 2, -p.h / 2);
  shadow(ctx, 5, 7, p.w, p.h);
  // The poster hangs wholly inside the window's lower-right pane, clear
  // of both mullions and of the desk note below it. Jagged tear: the
  // right edge holds until the 21: row, then a torn bite cuts through
  // that row's minutes and takes the bottom corner with it.
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(p.w - 10, 0);
  ctx.lineTo(p.w - 4, 24); ctx.lineTo(p.w - 12, 48); ctx.lineTo(p.w - 5, 74);
  ctx.lineTo(p.w - 11, 98); ctx.lineTo(p.w - 6, 118);
  ctx.lineTo(p.w - 38, 128); ctx.lineTo(p.w - 20, 138); ctx.lineTo(p.w - 44, 146);
  ctx.lineTo(p.w - 28, p.h);
  ctx.lineTo(0, p.h);
  ctx.closePath();
  const aged = ctx.createLinearGradient(0, 0, 0, p.h);
  aged.addColorStop(0, '#FFF8E0');
  aged.addColorStop(1, '#F2E0B2');
  ctx.fillStyle = aged; ctx.fill();
  ctx.strokeStyle = P.paperShade; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(201,182,142,0.95)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p.w - 6, 118);
  ctx.lineTo(p.w - 38, 128); ctx.lineTo(p.w - 20, 138); ctx.lineTo(p.w - 44, 146);
  ctx.lineTo(p.w - 28, p.h);
  ctx.stroke();
  // oxblood rule under the masthead, tape at the corners, one brass pin
  rect(ctx, 10, 33, p.w - 32, 3, P.rustDark);
  rect(ctx, 8, -6, 30, 12, 'rgba(224,200,140,0.65)');
  rect(ctx, p.w - 46, -6, 30, 12, 'rgba(224,200,140,0.65)');
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.arc(14, 10, 3.4, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'NIGHT FERRY', 11, 27, 'bold 18px Georgia, serif', P.rustDark);
  text(ctx, 'last boat · pier 2', 11, 50, 'italic bold 13px Georgia, serif', P.ink);
  const rows = ['19:40', '20:10', '20:40', '21:—'];
  rows.forEach((r, i) => {
    const y = 76 + i * 23;
    text(ctx, r, 12, y, i === 3 ? 'bold 29px "Courier New", monospace' : 'bold 22px "Courier New", monospace', i === 3 ? P.rustDark : P.ink);
    if (i < 3) text(ctx, '· pier 2', 84, y, '11.5px Georgia, serif', '#6B5B3E');
  });
  ctx.restore();
}

// A gilt-framed harbour painting: the keeper's pride, moon over the crossing.
function drawPainting(ctx) {
  const p = ROOM.painting;
  shadow(ctx, p.x + 6, p.y + 8, p.w, p.h);
  box(ctx, p.x, p.y, p.w, p.h, '#8A6A2F', '#5C4517', 3);
  box(ctx, p.x + 6, p.y + 6, p.w - 12, p.h - 12, '#0E2A38', '#5C4517', 1.5);
  const ix = p.x + 6, iy = p.y + 6, iw = p.w - 12, ih = p.h - 12;
  ctx.save();
  ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip();
  ctx.fillStyle = '#E8EFE6';
  ctx.beginPath(); ctx.arc(ix + iw - 26, iy + 15, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#081C26';
  ctx.beginPath();
  ctx.moveTo(ix, iy + ih * 0.62);
  ctx.lineTo(ix + 52, iy + ih * 0.44);
  ctx.lineTo(ix + 96, iy + ih * 0.62);
  ctx.lineTo(ix + iw, iy + ih * 0.56);
  ctx.lineTo(ix + iw, iy + ih);
  ctx.lineTo(ix, iy + ih);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(191,216,210,0.55)';
  ctx.lineWidth = 1.6;
  const r = rng(31);
  for (let i = 0; i < 7; i++) {
    const y = iy + ih * 0.68 + i * 3.4;
    ctx.beginPath();
    ctx.moveTo(ix + 8 + r() * 30, y);
    ctx.lineTo(ix + 44 + r() * 70, y);
    ctx.stroke();
  }
  // tiny ferry with lit windows crossing the painted water
  ctx.fillStyle = '#04090E';
  ctx.fillRect(ix + 58, iy + ih * 0.52, 34, 7);
  ctx.fillRect(ix + 66, iy + ih * 0.52 - 7, 18, 7);
  ctx.fillStyle = P.ferryLit;
  for (let i = 0; i < 3; i++) ctx.fillRect(ix + 69 + i * 6, iy + ih * 0.52 - 5, 3.4, 3.4);
  ctx.restore();
  // brass title plate on the frame's lower rail, clear of the wall bell
  box(ctx, p.x + 8, p.y + p.h - 15, 104, 12, P.brassDark, '#5C4517', 1);
  text(ctx, 'THE LAST CROSSING', p.x + 60, p.y + p.h - 5.5, 'bold 8.5px Georgia, serif', '#241708', 'center');
}

// The pier clock, stopped eight minutes before the last boat: 20:52.
function drawClock(ctx) {
  const c = ROOM.clock;
  shadow(ctx, c.x - c.r + 6, c.y - c.r + 9, c.r * 2, c.r * 2);
  ctx.fillStyle = P.woodDark;
  ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#170D05'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = P.brassDark;
  ctx.beginPath(); ctx.arc(c.x, c.y, c.r - 6, 0, Math.PI * 2); ctx.fill();
  const face = ctx.createRadialGradient(c.x - 12, c.y - 14, 6, c.x, c.y, c.r - 10);
  face.addColorStop(0, '#F6ECD2');
  face.addColorStop(1, '#DEC9A0');
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(c.x, c.y, c.r - 10, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const big = i % 5 === 0;
    ctx.strokeStyle = '#3A2E1A';
    ctx.lineWidth = big ? 3 : 1.2;
    ctx.beginPath();
    ctx.moveTo(c.x + Math.sin(a) * (c.r - (big ? 19 : 15)), c.y - Math.cos(a) * (c.r - (big ? 19 : 15)));
    ctx.lineTo(c.x + Math.sin(a) * (c.r - 12), c.y - Math.cos(a) * (c.r - 12));
    ctx.stroke();
  }
  text(ctx, '12', c.x, c.y - c.r + 32, 'bold 16px Georgia, serif', '#3A2E1A', 'center');
  text(ctx, '3', c.x + c.r - 24, c.y + 6, 'bold 16px Georgia, serif', '#3A2E1A', 'center');
  text(ctx, '6', c.x, c.y + c.r - 18, 'bold 16px Georgia, serif', '#3A2E1A', 'center');
  text(ctx, '9', c.x - c.r + 24, c.y + 6, 'bold 16px Georgia, serif', '#3A2E1A', 'center');
  text(ctx, 'PIER TIME', c.x, c.y + 22, 'bold 8px Georgia, serif', '#6B5B3E', 'center');
  const hourA = ((8 + 52 / 60) / 12) * Math.PI * 2;
  const minA = (52 / 60) * Math.PI * 2;
  ctx.strokeStyle = '#241708';
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + Math.sin(hourA) * 20, c.y - Math.cos(hourA) * 20); ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + Math.sin(minA) * 30, c.y - Math.cos(minA) * 30); ctx.stroke();
  ctx.fillStyle = P.brassDark;
  ctx.beginPath(); ctx.arc(c.x, c.y, 4.4, 0, Math.PI * 2); ctx.fill();
  // glass sheen
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.ellipse(c.x - 14, c.y - 18, 20, 10, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}

function drawTideChart(ctx) {
  const t = ROOM.tideChart;
  shadow(ctx, t.x + 5, t.y + 7, t.w, t.h);
  box(ctx, t.x - 4, t.y - 4, t.w + 8, t.h + 8, P.woodDark, '#170D05', 2);
  const aged = ctx.createLinearGradient(0, t.y, 0, t.y + t.h);
  aged.addColorStop(0, '#FFF4D4');
  aged.addColorStop(1, '#EDD9A8');
  box(ctx, t.x, t.y, t.w, t.h, aged, P.paperShade, 1.5);
  text(ctx, 'TIDE TABLE', t.x + 10, t.y + 22, 'bold 16.5px Georgia, serif', '#4A3A1E');
  text(ctx, 'DEC', t.x + t.w - 10, t.y + 21, 'bold 11px Georgia, serif', P.rustDark, 'right');
  rect(ctx, t.x + 10, t.y + 27, t.w - 20, 2, P.rustDark);
  // ruled grid, two curves: today's tide in oxblood over yesterday's teal
  ctx.strokeStyle = 'rgba(107,91,62,0.4)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(t.x + 10, t.y + 44 + i * 15); ctx.lineTo(t.x + t.w - 10, t.y + 44 + i * 15); ctx.stroke();
  }
  for (const [phase, col, lw] of [[0.7, 'rgba(57,80,90,0.75)', 2], [0, P.rustDark, 3]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) {
      const x = t.x + 12 + i * ((t.w - 24) / 30);
      const y = t.y + 68 - Math.sin(i / 4.6 + phase) * 21;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  text(ctx, 'HIGH', t.x + 34, t.y + 42, 'bold 9px Georgia, serif', P.rustDark);
  text(ctx, 'LOW', t.x + t.w - 40, t.y + 98, 'bold 9px Georgia, serif', '#39505A');
  text(ctx, 'high water at dusk', t.x + 10, t.y + t.h - 7, 'italic 11.5px Georgia, serif', '#5C4A28');
}

// December calendar: each date sits in its own ruled cell — column pitch
// 15.8px against a 13.2px two-digit Courier numeral, hairline rules in
// the gaps — so two-digit dates never run together, even at tile size.
// The 21st is circled in rust, matching the poster's torn 21: row.
function drawCalendar(ctx) {
  const c = ROOM.calendar;
  shadow(ctx, c.x + 5, c.y + 7, c.w, c.h);
  box(ctx, c.x, c.y, c.w, c.h, '#FFF4D4', P.paperShade, 2);
  rect(ctx, c.x, c.y, c.w, 30, P.rustDark);
  text(ctx, 'DECEMBER', c.x + c.w / 2, c.y + 21, 'bold 15px Georgia, serif', P.cream, 'center');
  const colX = (col) => c.x + 11 + col * 15.8;
  const rowY = (r) => c.y + 50 + r * 16.5;
  // ruled grid: hairlines midway between columns and rows
  ctx.strokeStyle = 'rgba(74,58,30,0.20)'; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let col = 0; col < 6; col++) {
    const gx = Math.round(colX(col) + 7.9) + 0.5;
    ctx.moveTo(gx, c.y + 34); ctx.lineTo(gx, c.y + 118);
  }
  for (let r = 0; r < 4; r++) {
    const gy = Math.round(rowY(r) + 4.6) + 0.5;
    ctx.moveTo(c.x + 4, gy); ctx.lineTo(c.x + c.w - 4, gy);
  }
  ctx.stroke();
  ctx.font = 'bold 11px "Courier New", monospace';
  ctx.textAlign = 'center';
  for (let r = 0; r < 5; r++) {
    for (let col = 0; col < 7; col++) {
      const d = r * 7 + col + 1;
      if (d > 31) break;
      if (d === 21) {
        ctx.fillStyle = 'rgba(165,71,47,0.20)';
        ctx.beginPath(); ctx.ellipse(colX(col), rowY(r) - 4, 9.2, 7.6, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = d === 21 ? P.rustDark : '#4A3A1E';
      ctx.fillText(String(d), colX(col), rowY(r));
    }
  }
  ctx.strokeStyle = P.rustDark; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(colX(6), rowY(2) - 4, 9.2, 7.6, 0, 0, Math.PI * 2); ctx.stroke();
  text(ctx, 'tonight circled', c.x + c.w / 2, c.y + c.h - 6, 'italic 10px Georgia, serif', '#6B5B3E', 'center');
}

function drawTicketRack(ctx) {
  const r = ROOM.ticketRack;
  shadow(ctx, r.x + 5, r.y + 7, r.w, r.h);
  box(ctx, r.x, r.y, r.w, r.h, P.wood, '#170D05', 2.5);
  grain(ctx, r.x, r.y, r.w, r.h, '#170D05', true, 123, 6);
  const cols = ['#D8C9A8', '#B9A8C4', '#9FB8A8', '#D8B48C', '#A8BCC8', '#C49A9A'];
  for (let row = 0; row < 2; row++) {
    rect(ctx, r.x + 5, r.y + 8 + row * 38, r.w - 10, 32, 'rgba(10,5,2,0.45)');
    for (let i = 0; i < 6; i++) {
      const x = r.x + 9 + i * 17.4, y = r.y + 11 + row * 38;
      box(ctx, x, y, 14, 27, cols[(i + row * 3) % 6], 'rgba(46,42,32,0.55)', 1);
      rect(ctx, x + 2, y + 4, 10, 3, 'rgba(46,42,32,0.5)');
      text(ctx, String(1 + ((i + row) % 3)), x + 7, y + 21, 'bold 9px "Courier New", monospace', 'rgba(46,42,32,0.75)', 'center');
    }
  }
  box(ctx, r.x + 24, r.y + r.h - 17, r.w - 48, 13, P.brassDark, '#5C4517', 1);
  text(ctx, 'TICKETS', r.x + r.w / 2, r.y + r.h - 6.5, 'bold 10px Georgia, serif', '#241708', 'center');
}

function drawWallBell(ctx) {
  const b = ROOM.wallBell;
  shadow(ctx, b.x + 4, b.y + 6, b.w, b.h);
  box(ctx, b.x, b.y, b.w, b.h, P.wood, '#170D05', 2);
  grain(ctx, b.x, b.y, b.w, b.h, '#170D05', true, 55, 3);
  const dome = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y);
  dome.addColorStop(0, '#8A6420');
  dome.addColorStop(0.45, '#F0C86A');
  dome.addColorStop(1, '#8A6420');
  ctx.fillStyle = dome;
  ctx.beginPath(); ctx.arc(b.x + b.w / 2, b.y + 27, 15, Math.PI, 0); ctx.fill();
  rect(ctx, b.x + b.w / 2 - 17, b.y + 27, 34, 5, P.brassDark);
  ctx.beginPath(); ctx.arc(b.x + b.w / 2, b.y + 36, 4, 0, Math.PI * 2); ctx.fill();
  glow(ctx, b.x + b.w / 2, b.y + 22, 34, 0.16);
  text(ctx, 'BELL', b.x + b.w / 2, b.y + b.h - 4, 'bold 9px Georgia, serif', P.cream, 'center');
}

// Cork board of harbour notices under the ticket rack.
function drawNoticeBoard(ctx) {
  const n = ROOM.noticeBoard;
  shadow(ctx, n.x + 5, n.y + 7, n.w, n.h);
  box(ctx, n.x, n.y, n.w, n.h, P.woodDark, '#170D05', 2.5);
  box(ctx, n.x + 6, n.y + 6, n.w - 12, n.h - 12, '#6B4A2E', '#4A3018', 1.5);
  const notes = [
    [10, 12, 50, 38, -0.05, '#EFE0BC', 'NO CREDIT'],
    [68, 10, 50, 34, 0.06, '#DCE4D8', 'PIER 2 →'],
    [14, 56, 46, 36, 0.04, '#E8D4C4', 'MIND THE'],
    [70, 52, 48, 40, -0.04, '#EFE0BC', 'FOG BELL'],
  ];
  for (const [dx, dy, w, h, rot, col, head] of notes) {
    ctx.save();
    ctx.translate(n.x + dx + w / 2, n.y + dy + h / 2);
    ctx.rotate(rot);
    box(ctx, -w / 2 + 2, -h / 2 + 3, w, h, 'rgba(4,10,12,0.4)', null, 0);
    box(ctx, -w / 2, -h / 2, w, h, col, 'rgba(46,42,32,0.4)', 1);
    text(ctx, head, 0, -h / 2 + 13, 'bold 9px Georgia, serif', P.rustDark, 'center');
    ctx.strokeStyle = 'rgba(46,42,32,0.55)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 6, -h / 2 + 20 + i * 6);
      ctx.lineTo(w / 2 - 6 - (i % 2) * 9, -h / 2 + 20 + i * 6);
      ctx.stroke();
    }
    ctx.fillStyle = P.rust;
    ctx.beginPath(); ctx.arc(0, -h / 2 + 4, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // brass plate on the board's bottom rail, wholly inside the frame
  box(ctx, n.x + 36, n.y + n.h - 15, 60, 12, P.brassDark, '#5C4517', 1);
  text(ctx, 'NOTICES', n.x + n.w / 2, n.y + n.h - 5.5, 'bold 9px Georgia, serif', '#241708', 'center');
}

// Steam pipe run with two brass gauges and a red valve wheel, over the
// cash chest and safe — the office breathes with the ferry's boiler.
function drawPipesAndGauges(ctx) {
  const y = 330;
  rect(ctx, 598, y, 404, 13, '#2A3438');
  rect(ctx, 598, y + 2, 404, 3, 'rgba(191,216,210,0.28)');
  rect(ctx, 598, y + 10, 404, 3, 'rgba(0,0,0,0.5)');
  for (const fx of [618, 712, 806, 900, 978]) {
    box(ctx, fx, y - 4, 10, 21, P.steelDark, '#10181C', 1.5);
    ctx.fillStyle = P.brassDark;
    ctx.beginPath(); ctx.arc(fx + 5, y + 1, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(fx + 5, y + 12, 2, 0, Math.PI * 2); ctx.fill();
  }
  rect(ctx, 992, y, 13, 96, '#2A3438'); // drop pipe beside the door frame
  rect(ctx, 994, y, 3, 96, 'rgba(191,216,210,0.22)');
  gauge(ctx, 662, 384, 30, 'STEAM', -0.7);
  gauge(ctx, 752, 384, 30, 'TIDE', 0.55);
  // red steam valve wheel — small, spoked and tagged, so it never reads
  // as a fourth dial beside the safe
  const vx = 824, vy = 372;
  rect(ctx, vx - 3.5, y + 13, 7, vy - 15 - (y + 13), P.steelDark);
  ctx.strokeStyle = '#8E3B28';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(vx, vy, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3.4;
  for (let i = 0; i < 3; i++) {
    const a = i * (Math.PI * 2 / 3) + 0.4;
    ctx.beginPath();
    ctx.moveTo(vx - Math.cos(a) * 13.5, vy - Math.sin(a) * 13.5);
    ctx.lineTo(vx + Math.cos(a) * 13.5, vy + Math.sin(a) * 13.5);
    ctx.stroke();
  }
  ctx.fillStyle = P.brassDark;
  ctx.beginPath(); ctx.arc(vx, vy, 4.6, 0, Math.PI * 2); ctx.fill();
  box(ctx, vx - 36, vy + 20, 72, 14, P.brassDark, '#5C4517', 1);
  text(ctx, 'STEAM VALVE', vx, vy + 30.5, 'bold 9px Georgia, serif', '#241708', 'center');
}

function gauge(ctx, cx, cy, r, label, needle) {
  rect(ctx, cx - 4, cy - r - 14, 8, 16, P.steelDark);
  ctx.fillStyle = P.brassDark;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5C4517'; ctx.lineWidth = 2; ctx.stroke();
  const face = ctx.createRadialGradient(cx - 8, cy - 10, 4, cx, cy, r - 5);
  face.addColorStop(0, '#F6ECD2');
  face.addColorStop(1, '#DCC79C');
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(cx, cy, r - 5, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * 0.75 + i * (Math.PI * 1.5 / 8);
    ctx.strokeStyle = i > 6 ? P.rustDark : '#3A2E1A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12));
    ctx.lineTo(cx + Math.cos(a) * (r - 7), cy + Math.sin(a) * (r - 7));
    ctx.stroke();
  }
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(Math.PI * 0.75 + (needle + 1) * Math.PI * 0.75) * (r - 11),
             cy + Math.sin(Math.PI * 0.75 + (needle + 1) * Math.PI * 0.75) * (r - 11));
  ctx.stroke();
  ctx.fillStyle = P.brassDark;
  ctx.beginPath(); ctx.arc(cx, cy, 3.6, 0, Math.PI * 2); ctx.fill();
  text(ctx, label, cx, cy + r - 9, 'bold 8.5px Georgia, serif', '#4A3A1E', 'center');
}

function drawCoat(ctx) {
  const c = ROOM.coatHook;
  box(ctx, c.x, c.y, c.w, 15, P.wood, '#170D05', 2);
  grain(ctx, c.x, c.y, c.w, 15, '#170D05', false, 71, 3);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = P.brass;
    ctx.beginPath(); ctx.arc(c.x + 16 + i * 26, c.y + 18, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.brassDark; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(c.x + 16 + i * 26, c.y + 22, 5, Math.PI, 0); ctx.stroke();
  }
  // keeper's oilskin coat on the middle hook, scarf over the shoulder
  const coat = ctx.createLinearGradient(c.x + 18, 0, c.x + 66, 0);
  coat.addColorStop(0, '#22303E');
  coat.addColorStop(0.5, '#31465A');
  coat.addColorStop(1, '#1C2A36');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(c.x + 42, c.y + 20);
  ctx.lineTo(c.x + 62, c.y + 38); ctx.lineTo(c.x + 66, c.y + 152);
  ctx.lineTo(c.x + 52, c.y + 166); ctx.lineTo(c.x + 32, c.y + 166);
  ctx.lineTo(c.x + 18, c.y + 152); ctx.lineTo(c.x + 22, c.y + 38);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(6,12,16,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(c.x + 42, c.y + 34); ctx.lineTo(c.x + 42, c.y + 162); ctx.stroke();
  ctx.fillStyle = P.brass;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(c.x + 47, c.y + 58 + i * 24, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  rect(ctx, c.x + 24, c.y + 104, 13, 11, 'rgba(6,12,16,0.55)');
  rect(ctx, c.x + 48, c.y + 104, 13, 11, 'rgba(6,12,16,0.55)');
  ctx.strokeStyle = '#7E3520'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(c.x + 34, c.y + 30);
  ctx.quadraticCurveTo(c.x + 30, c.y + 74, c.x + 36, c.y + 112);
  ctx.stroke();
  ctx.strokeStyle = '#A5472F'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(c.x + 31 + i * 4, c.y + 112); ctx.lineTo(c.x + 31 + i * 4, c.y + 122); ctx.stroke();
  }
  // flat cap on the left hook, sou'wester on the right
  ctx.fillStyle = '#3E3222';
  ctx.beginPath(); ctx.arc(c.x + 16, c.y + 34, 13, Math.PI, 0); ctx.fill();
  rect(ctx, c.x + 1, c.y + 34, 30, 4.5, '#3E3222');
  ctx.fillStyle = '#8A6A2F';
  ctx.beginPath(); ctx.arc(c.x + 68, c.y + 32, 11, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.ellipse(c.x + 68, c.y + 34, 17, 4.5, 0, 0, Math.PI * 2); ctx.fill();
}

// The hanging enamel lamp: the room's warm heart, drawn over the wall so
// its cone falls across tide chart, gauges and cash chest.
function drawHangingLamp(ctx) {
  const cx = 667;
  rect(ctx, cx - 2, 58, 4, 34, '#0E1114');
  for (let y = 62; y < 92; y += 7) {
    ctx.strokeStyle = '#2A3438'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, y, 3.4, 4.6, 0, 0, Math.PI * 2); ctx.stroke();
  }
  const shade = ctx.createLinearGradient(cx - 52, 0, cx + 52, 0);
  shade.addColorStop(0, '#1A4540');
  shade.addColorStop(0.5, '#2E6B62');
  shade.addColorStop(1, '#14332F');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(cx - 54, 130); ctx.lineTo(cx + 54, 130); ctx.lineTo(cx + 22, 90); ctx.lineTo(cx - 22, 90);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#0A1C1A'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(240,200,106,0.85)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(cx - 54, 130); ctx.lineTo(cx + 54, 130); ctx.stroke();
  rect(ctx, cx - 10, 82, 20, 10, P.brassDark);
  ctx.fillStyle = '#FFE9B8';
  ctx.beginPath(); ctx.arc(cx, 137, 13, 0, Math.PI * 2); ctx.fill();
  glow(ctx, cx, 140, 200, 0.55);
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = P.glow;
  ctx.beginPath();
  ctx.moveTo(cx - 44, 132); ctx.lineTo(cx + 44, 132); ctx.lineTo(cx + 190, 640); ctx.lineTo(cx - 190, 640);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Logbook shelf under the window: three shelves of bound years, jars of
// ticket stubs, and a lit lantern on top.
function drawBookshelf(ctx) {
  const b = ROOM.bookshelf;
  shadow(ctx, b.x + 6, b.y + b.h - 4, b.w, 10);
  box(ctx, b.x, b.y, b.w, b.h, P.woodDark, '#170D05', 3);
  box(ctx, b.x + 7, b.y + 7, b.w - 14, b.h - 14, '#1E130A', '#0E0702', 1.5);
  const spineCols = ['#7A3E34', '#35605A', '#425E7A', '#8A6234', '#64405E', '#94742F', '#3E663C', '#A5472F'];
  const r = rng(2024);
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = b.y + 14 + shelf * 52;
    let x = b.x + 12;
    while (x < b.x + b.w - 26) {
      const bw = 9 + r() * 8;
      const bh = 34 + r() * 8;
      if (r() > 0.88) { x += 12; continue; } // a gap where a year is missing
      box(ctx, x, sy + 42 - bh, bw, bh, spineCols[Math.floor(r() * spineCols.length)], 'rgba(6,10,12,0.6)', 1);
      rect(ctx, x + 1.5, sy + 42 - bh + 5, bw - 3, 2, 'rgba(217,169,78,0.55)');
      rect(ctx, x + 1.5, sy + 42 - bh + 11, bw - 3, 1.4, 'rgba(239,227,196,0.4)');
      x += bw + 1.6;
    }
    rect(ctx, b.x + 7, sy + 42, b.w - 14, 6, P.wood);
    grain(ctx, b.x + 7, sy + 42, b.w - 14, 6, '#170D05', false, 300 + shelf, 2);
  }
  box(ctx, b.x + 43, b.y - 17, 72, 15, P.brassDark, '#5C4517', 1);
  text(ctx, 'LOGBOOKS', b.x + b.w / 2, b.y - 6, 'bold 9.5px Georgia, serif', '#241708', 'center');
  // lit storm lantern on the shelf top, left corner
  const lx = b.x + 26, ly = b.y - 46;
  glow(ctx, lx, ly + 22, 62, 0.38);
  box(ctx, lx - 11, ly + 6, 22, 34, 'rgba(255,194,92,0.30)', '#0E1114', 2);
  ctx.fillStyle = '#FFD98A';
  ctx.beginPath(); ctx.ellipse(lx, ly + 26, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
  rect(ctx, lx - 13, ly + 2, 26, 6, '#0E1114');
  rect(ctx, lx - 13, ly + 40, 26, 5, '#0E1114');
  ctx.strokeStyle = '#0E1114'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(lx, ly + 2, 9, Math.PI, 0); ctx.stroke();
  // stub jars beside it
  for (const [jx, col] of [[b.x + 122, '#B9A8C4'], [b.x + 142, '#9FB8A8']]) {
    box(ctx, jx, b.y - 30, 16, 30, 'rgba(157,179,172,0.20)', 'rgba(191,216,210,0.5)', 1.5);
    rect(ctx, jx + 2.5, b.y - 18, 11, 16, col);
    rect(ctx, jx + 1, b.y - 34, 14, 5, P.brassDark);
  }
}

function drawDesk(ctx, s) {
  const d = ROOM.desk;
  shadow(ctx, d.x + 8, d.y + d.h - 4, d.w, 12);
  const body = ctx.createLinearGradient(d.x, 0, d.x + d.w, 0);
  body.addColorStop(0, '#4E3620');
  body.addColorStop(0.5, '#654626');
  body.addColorStop(1, '#453016');
  box(ctx, d.x, d.y + 26, d.w, d.h - 26, body, '#170D05', 3);
  grain(ctx, d.x, d.y + 26, d.w, d.h - 26, '#170D05', false, 808, 12);
  // counter top with a worn brass edge strip
  box(ctx, d.x - 10, d.y, d.w + 20, 28, '#77552E', '#170D05', 3);
  grain(ctx, d.x - 10, d.y, d.w + 20, 28, '#241708', false, 809, 5);
  rect(ctx, d.x - 10, d.y + 24, d.w + 20, 4, 'rgba(217,169,78,0.45)');
  // brass nameplate on the desk front, clear of logbook and scrap page
  box(ctx, d.x + 56, d.y + 36, 118, 17, P.brass, P.brassDark, 1.5);
  text(ctx, 'NIGHT FERRY Co.', d.x + 115, d.y + 49, 'bold 11.5px Georgia, serif', '#3A2A08', 'center');
  // banker's lamp, green glass shade, warm pool over the counter's left end
  const lx = d.x + 34;
  glow(ctx, lx + 6, d.y - 26, 96, 0.40);
  rect(ctx, lx - 3, d.y - 30, 6, 32, P.brassDark);
  ctx.fillStyle = P.brassDark;
  ctx.beginPath(); ctx.ellipse(lx, d.y + 3, 17, 5, 0, 0, Math.PI * 2); ctx.fill();
  const shadeG = ctx.createLinearGradient(lx - 30, 0, lx + 30, 0);
  shadeG.addColorStop(0, '#14532D');
  shadeG.addColorStop(0.5, '#1E7A44');
  shadeG.addColorStop(1, '#0E3D20');
  ctx.fillStyle = shadeG;
  ctx.beginPath(); ctx.ellipse(lx + 4, d.y - 34, 31, 17, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = 'rgba(255,226,168,0.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(lx + 4, d.y - 34, 31, 6, 0, 0, Math.PI); ctx.stroke();
  ctx.fillStyle = '#FFE2A8';
  ctx.beginPath(); ctx.ellipse(lx + 4, d.y - 31, 20, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  // desk bell beside the lamp
  const bell = ctx.createLinearGradient(d.x + 78, 0, d.x + 108, 0);
  bell.addColorStop(0, '#8A6420');
  bell.addColorStop(0.45, '#F0C86A');
  bell.addColorStop(1, '#8A6420');
  ctx.fillStyle = bell;
  ctx.beginPath(); ctx.arc(d.x + 94, d.y - 2, 14, Math.PI, 0); ctx.fill();
  rect(ctx, d.x + 78, d.y - 2, 32, 4, P.brassDark);
  ctx.beginPath(); ctx.arc(d.x + 94, d.y - 17, 3.6, 0, Math.PI * 2); ctx.fill();
  // inkwell, quill and a chipped mug along the counter
  box(ctx, d.x + 122, d.y - 13, 17, 13, '#10181C', '#05090C', 1.5);
  ctx.fillStyle = '#1B2A4A';
  ctx.beginPath(); ctx.ellipse(d.x + 130.5, d.y - 13, 6, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#EFE3C4'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(d.x + 132, d.y - 14);
  ctx.quadraticCurveTo(d.x + 146, d.y - 34, d.x + 158, d.y - 40);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(239,227,196,0.6)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(d.x + 140 + i * 5, d.y - 26 - i * 3.4);
    ctx.lineTo(d.x + 148 + i * 5, d.y - 32 - i * 3.4);
    ctx.stroke();
  }
  box(ctx, d.x + 262, d.y - 18, 21, 18, '#7E3520', '#4A1E10', 1.5);
  ctx.strokeStyle = '#7E3520'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(d.x + 286, d.y - 9, 6.5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(239,227,196,0.35)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(d.x + 270, d.y - 24);
  ctx.bezierCurveTo(d.x + 266, d.y - 32, d.x + 276, d.y - 36, d.x + 271, d.y - 44);
  ctx.stroke();
  // stacked ledgers at the counter's right end
  box(ctx, d.x + 196, d.y - 13, 56, 13, '#27403C', '#0E1E1A', 1.5);
  box(ctx, d.x + 202, d.y - 25, 48, 12, '#5C2E28', '#2E1410', 1.5);
  rect(ctx, d.x + 196, d.y - 9, 56, 2, 'rgba(217,169,78,0.6)');
  rect(ctx, d.x + 202, d.y - 21, 48, 2, 'rgba(217,169,78,0.6)');
  drawLogbook(ctx, s);
  drawDeskDrawer(ctx, s);
  // drawer bank right side, brass pulls
  for (let i = 0; i < 2; i++) {
    box(ctx, d.x + 196, d.y + 52 + i * 54, 86, 44, '#422C16', '#170D05', 2);
    grain(ctx, d.x + 196, d.y + 52 + i * 54, 86, 44, '#170D05', false, 820 + i, 4);
    box(ctx, d.x + 196, d.y + 52 + i * 54, 86, 44, null, 'rgba(217,169,78,0.18)', 1);
    box(ctx, d.x + 227, d.y + 69 + i * 54, 24, 8, P.brass, P.brassDark, 1);
  }
}

function drawLogbook(ctx, s) {
  const l = ROOM.logbook;
  shadow(ctx, l.x - 2, l.y + l.h - 2, l.w + 8, 7);
  // oxblood cover, two cream pages, right page torn out
  ctx.fillStyle = '#4A2018';
  ctx.fillRect(l.x - 5, l.y + 6, l.w + 10, l.h - 2);
  rect(ctx, l.x - 5, l.y + 6, l.w + 10, 3, 'rgba(217,169,78,0.5)');
  const page = ctx.createLinearGradient(l.x, 0, l.x + 62, 0);
  page.addColorStop(0, '#E9D9B4');
  page.addColorStop(1, '#F6ECD2');
  box(ctx, l.x, l.y, 62, l.h, page, P.paperShade, 1.5);
  text(ctx, '21 DEC', l.x + 7, l.y + 13, 'bold 9px Georgia, serif', P.rustDark);
  ctx.strokeStyle = 'rgba(46,42,32,0.6)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(l.x + 7, l.y + 23 + i * 10);
    ctx.bezierCurveTo(l.x + 22, l.y + 19 + i * 10, l.x + 36, l.y + 27 + i * 10, l.x + 55, l.y + 22 + i * 10);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(l.x + 62, l.y);
  ctx.lineTo(l.x + 84, l.y + 4); ctx.lineTo(l.x + 72, l.y + 16); ctx.lineTo(l.x + 88, l.y + 28);
  ctx.lineTo(l.x + 74, l.y + 40); ctx.lineTo(l.x + 84, l.y + l.h);
  ctx.lineTo(l.x + 62, l.y + l.h);
  ctx.closePath();
  ctx.fillStyle = '#E4D3AC'; ctx.fill();
  ctx.strokeStyle = P.paperShade; ctx.stroke();
  if (has(s, 'page')) {
    // the recovered page lying on the counter left of the book, clear of
    // the poster above, the nameplate below and the book itself
    const px = 296, py = 446;
    box(ctx, px + 3, py + 4, 76, 44, P.shadow, null, 0);
    const scrap = ctx.createLinearGradient(px, 0, px + 76, 0);
    scrap.addColorStop(0, '#F6ECD2');
    scrap.addColorStop(1, '#E9D9B4');
    box(ctx, px, py, 76, 44, scrap, P.paperShade, 1.5);
    if (s.pageCleared) {
      text(ctx, 'lamp 18:20', px + 7, py + 15, 'bold 12px Georgia, serif', P.ink);
      text(ctx, 'bell 19:00', px + 7, py + 28, 'bold 12px Georgia, serif', P.ink);
      text(ctx, 'gate 19:30', px + 7, py + 41, 'bold 12px Georgia, serif', P.ink);
    } else {
      text(ctx, 'the hour…', px + 7, py + 15, 'italic 12px Georgia, serif', P.ink);
      ctx.save();
      ctx.globalAlpha = 0.5; ctx.fillStyle = '#3E382C';
      ctx.fillRect(px + 6, py + 19, 64, 8);
      ctx.fillRect(px + 6, py + 29, 50, 8);
      ctx.restore();
      text(ctx, '…the stub', px + 7, py + 43, 'italic 12px Georgia, serif', P.ink);
    }
  }
}

function drawDeskDrawer(ctx, s) {
  const d = ROOM.deskDrawer;
  if (s.deskDrawerOpen) {
    box(ctx, d.x - 8, d.y + 6, d.w + 16, d.h + 4, '#241708', '#0E0702', 2);
    box(ctx, d.x - 2, d.y + 14, d.w + 4, d.h - 16, '#5C4023', '#170D05', 2);
    grain(ctx, d.x - 2, d.y + 14, d.w + 4, d.h - 16, '#241708', false, 830, 4);
    rect(ctx, d.x - 2, d.y + 14, d.w + 4, 7, 'rgba(255,184,77,0.14)');
    text(ctx, 'empty — searched', d.x + d.w / 2, d.y + 45, 'italic bold 13px Georgia, serif', P.cream, 'center');
  } else {
    box(ctx, d.x, d.y, d.w, d.h, '#422C16', '#170D05', 2);
    grain(ctx, d.x, d.y, d.w, d.h, '#170D05', false, 831, 5);
    box(ctx, d.x + 6, d.y + 6, d.w - 12, d.h - 12, null, 'rgba(217,169,78,0.20)', 1.5);
    box(ctx, d.x + d.w / 2 - 11, d.y + 13, 22, 27, P.brass, P.brassDark, 1.5);
    ctx.fillStyle = '#241708';
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 23, 4, 0, Math.PI * 2); ctx.fill();
    rect(ctx, d.x + d.w / 2 - 2, d.y + 25, 4, 8, '#241708');
    box(ctx, d.x + d.w / 2 - 15, d.y + 46, 30, 7, P.brass, P.brassDark, 1);
  }
}

function drawPlant(ctx, s) {
  const p = ROOM.plant;
  shadow(ctx, p.x + 10, p.y + p.h - 4, p.w - 12, 9);
  // low stand
  box(ctx, p.x + 8, p.y + 118, p.w - 16, 10, P.woodDark, '#170D05', 2);
  rect(ctx, p.x + 16, p.y + 128, 8, 42, P.woodDark);
  rect(ctx, p.x + p.w - 24, p.y + 128, 8, 42, P.woodDark);
  rect(ctx, p.x + 16, p.y + 152, p.w - 32, 5, P.woodDark);
  // terracotta pot with a brass band, damp soil
  const pot = ctx.createLinearGradient(p.x, 0, p.x + p.w, 0);
  pot.addColorStop(0, '#5C3626');
  pot.addColorStop(0.5, '#8A5240');
  pot.addColorStop(1, '#4A2A1C');
  ctx.fillStyle = pot;
  ctx.beginPath();
  ctx.moveTo(p.x + 14, p.y + 74); ctx.lineTo(p.x + p.w - 14, p.y + 74);
  ctx.lineTo(p.x + p.w - 24, p.y + 118); ctx.lineTo(p.x + 24, p.y + 118);
  ctx.closePath(); ctx.fill();
  box(ctx, p.x + 10, p.y + 64, p.w - 20, 13, '#6E4230', '#3E2114', 1.5);
  rect(ctx, p.x + 10, p.y + 74, p.w - 20, 3, 'rgba(217,169,78,0.55)');
  ctx.fillStyle = '#1E130A';
  ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + 66, p.w / 2 - 14, 5, 0, 0, Math.PI * 2); ctx.fill();
  // fern blades, deep green with lamplight tips
  const cx = p.x + p.w / 2, cy = p.y + 66;
  const blades = [[-56, -52], [-40, -82], [-18, -98], [2, -104], [22, -94], [42, -78], [58, -48], [-48, -26], [52, -24], [-28, -64], [32, -58]];
  ctx.lineCap = 'round';
  blades.forEach(([dx, dy], i) => {
    ctx.strokeStyle = i % 3 === 0 ? '#3A6B46' : i % 2 ? P.fern : P.fernDark;
    ctx.lineWidth = 6.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + dx * 0.45, cy + dy * 0.72, cx + dx, cy + dy);
    ctx.stroke();
    ctx.strokeStyle = i % 2 ? '#3A6B46' : P.fern;
    ctx.lineWidth = 2.4;
    for (let j = 1; j <= 4; j++) {
      const t = j / 5;
      const bx = cx + dx * t * 0.92, by = cy + dy * t;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - 9, by + 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 9, by + 7); ctx.stroke();
    }
  });
  if (!s.potSearched) {
    // brass key glinting under the top leaf, catching the lamplight
    const kx = cx + 18, ky = cy + 2;
    glow(ctx, kx + 8, ky + 4, 30, 0.30);
    ctx.save();
    ctx.translate(kx, ky); ctx.rotate(0.5);
    ctx.strokeStyle = '#F0C86A'; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, 3); ctx.lineTo(23, 10); ctx.stroke();
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(17, 8); ctx.lineTo(19, 15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, 10); ctx.lineTo(24, 17); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#FFF3C4';
    ctx.beginPath();
    ctx.moveTo(kx - 2, ky - 15); ctx.lineTo(kx + 2, ky - 4); ctx.lineTo(kx + 13, ky - 2); ctx.lineTo(kx + 2, ky + 2);
    ctx.lineTo(kx - 2, ky + 11); ctx.lineTo(kx - 4, ky + 1); ctx.lineTo(kx - 13, ky - 2); ctx.lineTo(kx - 4, ky - 4);
    ctx.closePath(); ctx.fill();
  }
}

function drawMopBucket(ctx) {
  const b = ROOM.mopBucket;
  shadow(ctx, b.x + 4, b.y + b.h - 2, b.w, 7);
  const galv = ctx.createLinearGradient(b.x, 0, b.x + b.w, 0);
  galv.addColorStop(0, '#33414A');
  galv.addColorStop(0.5, '#5A6E78');
  galv.addColorStop(1, '#2A363E');
  ctx.fillStyle = galv;
  ctx.beginPath();
  ctx.moveTo(b.x + 6, b.y + 16); ctx.lineTo(b.x + b.w - 6, b.y + 16);
  ctx.lineTo(b.x + b.w - 12, b.y + b.h); ctx.lineTo(b.x + 12, b.y + b.h);
  ctx.closePath(); ctx.fill();
  rect(ctx, b.x + 2, b.y + 12, b.w - 4, 6, '#22333B');
  ctx.strokeStyle = '#22333B'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(b.x + b.w / 2, b.y + 14, b.w / 2 - 4, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = 'rgba(191,216,210,0.30)';
  ctx.beginPath(); ctx.ellipse(b.x + b.w / 2, b.y + 17, b.w / 2 - 9, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  // mop leaning against the shelf
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(b.x + b.w - 8, b.y + 12); ctx.lineTo(b.x + b.w + 14, b.y - 64); ctx.stroke();
  ctx.strokeStyle = '#9A8B6E'; ctx.lineWidth = 2.6;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(b.x + b.w - 13 + i * 4, b.y + 12);
    ctx.quadraticCurveTo(b.x + b.w - 16 + i * 4, b.y + 26, b.x + b.w - 15 + i * 4.4, b.y + 38);
    ctx.stroke();
  }
}

function drawRug(ctx) {
  const r = ROOM.rug;
  shadow(ctx, r.x + 4, r.y + r.h - 3, r.w, 8);
  box(ctx, r.x, r.y, r.w, r.h, '#4A2A22', '#2E1A14', 3);
  box(ctx, r.x + 10, r.y + 8, r.w - 20, r.h - 16, '#57332A', '#8A6A2F', 2);
  box(ctx, r.x + 22, r.y + 15, r.w - 44, r.h - 30, '#4F2E26', 'rgba(217,169,78,0.35)', 1.5);
  // diamond medallions in faded gold and teal
  for (let x = r.x + 52; x < r.x + r.w - 40; x += 52) {
    ctx.strokeStyle = 'rgba(217,169,78,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, r.y + r.h / 2 - 13); ctx.lineTo(x + 14, r.y + r.h / 2); ctx.lineTo(x, r.y + r.h / 2 + 13); ctx.lineTo(x - 14, r.y + r.h / 2);
    ctx.closePath(); ctx.stroke();
    ctx.fillStyle = 'rgba(57,96,94,0.8)';
    ctx.beginPath();
    ctx.moveTo(x, r.y + r.h / 2 - 6); ctx.lineTo(x + 6.5, r.y + r.h / 2); ctx.lineTo(x, r.y + r.h / 2 + 6); ctx.lineTo(x - 6.5, r.y + r.h / 2);
    ctx.closePath(); ctx.fill();
  }
  // fringe at both ends
  ctx.strokeStyle = 'rgba(201,182,142,0.6)'; ctx.lineWidth = 1.8;
  for (let y = r.y + 5; y < r.y + r.h - 3; y += 7) {
    ctx.beginPath(); ctx.moveTo(r.x - 9, y); ctx.lineTo(r.x, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r.x + r.w, y); ctx.lineTo(r.x + r.w + 9, y); ctx.stroke();
  }
  // one lifted corner — the searchable tell
  ctx.fillStyle = '#38221C';
  ctx.beginPath();
  ctx.moveTo(r.x + r.w - 4, r.y + r.h - 4);
  ctx.lineTo(r.x + r.w - 46, r.y + r.h - 4);
  ctx.lineTo(r.x + r.w - 4, r.y + r.h - 28);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(2,8,10,0.5)';
  ctx.beginPath();
  ctx.moveTo(r.x + r.w - 46, r.y + r.h - 4);
  ctx.lineTo(r.x + r.w - 4, r.y + r.h - 28);
  ctx.lineTo(r.x + r.w - 30, r.y + r.h - 6);
  ctx.closePath(); ctx.fill();
}

// Floor dressing: a mail crate, a rope coil, dropped ticket stubs.
function drawFloorProps(ctx) {
  // mail crate in front of the safe's right foot
  const cx = 782, cy = 656;
  shadow(ctx, cx + 4, cy + 52, 76, 8);
  box(ctx, cx, cy, 76, 54, '#5C4023', '#241708', 2.5);
  grain(ctx, cx, cy, 76, 54, '#241708', false, 640, 5);
  for (const yy of [cy + 17, cy + 35]) rect(ctx, cx, yy, 76, 3, 'rgba(20,11,4,0.75)');
  ctx.strokeStyle = '#241708'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 76, cy + 54); ctx.stroke();
  box(ctx, cx + 16, cy + 20, 44, 15, '#EFE0BC', 'rgba(46,42,32,0.5)', 1);
  text(ctx, 'MAIL', cx + 38, cy + 31.5, 'bold 11px Georgia, serif', P.rustDark, 'center');
  // rope coil on the boards beside the rug
  const rx = 916, ry = 692;
  ctx.strokeStyle = '#6E5636';
  for (const [rr, lw] of [[30, 6], [21, 5.4], [13, 5]]) {
    ctx.lineWidth = lw;
    ctx.beginPath(); ctx.ellipse(rx, ry, rr, rr * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = '#54401F'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(rx + 28, ry + 6);
  ctx.quadraticCurveTo(rx + 58, ry + 16, rx + 84, ry + 8);
  ctx.stroke();
  // dropped stubs on the boards beside the rug, never on it
  const r = rng(515);
  const stubSpots = [[252, 668], [196, 706], [776, 728], [868, 660], [980, 720], [150, 656], [1040, 676]];
  for (let i = 0; i < stubSpots.length; i++) {
    const [sx, sy] = stubSpots[i];
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate((r() - 0.5) * 0.9);
    box(ctx, -11, -6, 22, 12, i % 2 ? '#D8C9A8' : '#B9A8C4', 'rgba(46,42,32,0.45)', 1);
    rect(ctx, -8, -3, 10, 2.4, 'rgba(46,42,32,0.5)');
    ctx.restore();
  }
}

function rivets(ctx, x, y, w, h, step = 26) {
  ctx.fillStyle = 'rgba(191,216,210,0.5)';
  for (let rx = x; rx <= x + w; rx += step) {
    ctx.beginPath(); ctx.arc(rx, y, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(rx, y + h, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  for (let ry = y + step; ry < y + h; ry += step) {
    ctx.beginPath(); ctx.arc(x, ry, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w, ry, 2.2, 0, Math.PI * 2); ctx.fill();
  }
}

function drawCashChest(ctx, s) {
  const c = ROOM.cashChest;
  shadow(ctx, c.x + 8, c.y + c.h - 4, c.w, 12);
  const iron = ctx.createLinearGradient(c.x, 0, c.x + c.w, 0);
  iron.addColorStop(0, '#26323A');
  iron.addColorStop(0.5, '#384A54');
  iron.addColorStop(1, '#202C34');
  box(ctx, c.x, c.y, c.w, c.h, iron, '#05090C', 3);
  box(ctx, c.x + 8, c.y + 8, c.w - 16, c.h - 16, null, 'rgba(191,216,210,0.35)', 2);
  rivets(ctx, c.x + 13, c.y + 13, c.w - 26, c.h - 26, 30);
  // brass plate, number engraved inside it so nothing clips the frame
  box(ctx, c.x + 18, c.y + 14, c.w - 36, 24, P.brass, P.brassDark, 1.5);
  text(ctx, 'No. 2', c.x + 36, c.y + 30, 'bold 10.5px Georgia, serif', '#5C4517', 'center');
  text(ctx, 'CASH DRAWER', c.x + c.w / 2 + 14, c.y + 31, 'bold 15px Georgia, serif', '#3A2A08', 'center');
  // keyhole escutcheon above the keypad
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.arc(c.x + c.w / 2, c.y + 54, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = P.brassDark; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#241708';
  ctx.beginPath(); ctx.arc(c.x + c.w / 2, c.y + 51, 3.6, 0, Math.PI * 2); ctx.fill();
  rect(ctx, c.x + c.w / 2 - 1.8, c.y + 53, 3.6, 7, '#241708');
  if (s.cashOpen) {
    // the drawer jaw pulled visibly out of the chest, past its frame, so
    // the open state reads by shape at tile size; keypad spent above it
    drawKeypadGrid(ctx, c.x + 26, c.y + 70, s, false, true);
    box(ctx, c.x - 10, c.y + 162, c.w + 20, 26, '#1C242A', '#05090C', 2);
    box(ctx, c.x + 2, c.y + 166, c.w - 4, 17, '#0E1418', '#05090C', 1.5);
    // a few coins left in the till, catching the light
    ctx.fillStyle = '#F0C86A';
    for (const dx of [36, 52, 140, 156]) {
      ctx.beginPath(); ctx.ellipse(c.x + dx, c.y + 176, 6, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, 'open — emptied', c.x + c.w / 2, c.y + 180, 'italic bold 12.5px Georgia, serif', P.cream, 'center');
    box(ctx, c.x - 10, c.y + 188, c.w + 20, 10, P.steel, '#05090C', 1.5);
  } else {
    drawKeypadGrid(ctx, c.x + 26, c.y + 70, s, true);
  }
}

// 3×4 backlit keypad: dark keys, big amber digits. Geometry is fixed —
// keypad.js owns the matching hit test (x=632, y=518, keys 34×24, gap 6).
export function drawKeypadGrid(ctx, x, y, s, lit, compact = false) {
  const kw = 34, kh = compact ? 20 : 24, gap = compact ? 4 : 6;
  const dim = s.elapsed < s.keypadDimUntil;
  const dw = kw * 3 + gap * 2;
  box(ctx, x - 5, y - 36, dw + 10, 30, '#0B100C', '#05090C', 2);
  const entry = s.keypadTarget === 'cash' ? s.keypadEntry : '';
  if (!s.cashOpen && entry === '') {
    // pre-entry the display reads intentionally locked — amber LOCKED
    // with a padlock mark, never four blank dots that look broken, and
    // never the code itself before it has been entered
    const cx = x + dw / 2, cy = y - 21;
    const amber = dim ? '#8A6F42' : '#FFC35C';
    ctx.strokeStyle = amber; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx - 47, cy - 1, 5.5, Math.PI, 0); ctx.stroke();
    box(ctx, cx - 54, cy - 1, 14, 11, amber, null, 0);
    ctx.fillStyle = '#0B100C';
    ctx.beginPath(); ctx.arc(cx - 47, cy + 3.4, 1.9, 0, Math.PI * 2); ctx.fill();
    rect(ctx, cx - 47.9, cy + 4.6, 1.8, 3.4, '#0B100C');
    text(ctx, 'LOCKED', cx + 9, cy + 6.5, 'bold 18px Georgia, serif', amber, 'center');
  } else {
    // partial entry shows its digits; after a successful entry the
    // display holds the code that opened it
    const shown = s.cashOpen ? CHAIN.keypadCode : entry;
    text(ctx, shown.padEnd(4, '·').split('').join(' '), x + dw / 2, y - 13, 'bold 20px "Courier New", monospace', dim ? '#5C6E52' : '#A8E88A', 'center');
  }
  if (lit) glow(ctx, x + dw / 2, y + 52, 86, 0.14);
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'];
  labels.forEach((lab, i) => {
    const kx = x + (i % 3) * (kw + gap);
    const ky = y + Math.floor(i / 3) * (kh + gap);
    const pressed = s.press && s.press.id === `cashKey-${lab}` && s.elapsed - s.press.at < 0.18;
    const key = ctx.createLinearGradient(kx, ky, kx, ky + kh);
    key.addColorStop(0, lit ? '#3A2E1A' : '#241E14');
    key.addColorStop(1, lit ? '#241708' : '#181208');
    box(ctx, kx, ky + (pressed ? 2 : 0), kw, kh, key, lit ? P.brassDark : '#4A3A1E', 1.5);
    text(ctx, lab, kx + kw / 2, ky + (pressed ? 2 : 0) + (compact ? 15 : 18), 'bold 17px "Courier New", monospace', lit ? '#FFC35C' : '#9A7A3A', 'center');
  });
}

function drawSafe(ctx, s) {
  const f = ROOM.safe;
  shadow(ctx, f.x + 8, f.y + f.h - 4, f.w, 12);
  const body = ctx.createLinearGradient(f.x, 0, f.x + f.w, 0);
  body.addColorStop(0, '#27444B');
  body.addColorStop(0.5, '#38606A');
  body.addColorStop(1, '#203A42');
  box(ctx, f.x, f.y, f.w, f.h, body, '#08141A', 3);
  box(ctx, f.x + 10, f.y + 10, f.w - 20, f.h - 20, null, 'rgba(239,192,94,0.55)', 2.5);
  rivets(ctx, f.x + 15, f.y + 15, f.w - 30, f.h - 30, 32);
  box(ctx, f.x + 58, f.y + 13, 80, 22, P.brass, P.brassDark, 1.5);
  text(ctx, 'SAFE', f.x + f.w / 2, f.y + 29, 'bold 15px Georgia, serif', '#3A2A08', 'center');
  text(ctx, 'No. 7', f.x + 30, f.y + 29, 'bold 10px Georgia, serif', 'rgba(239,227,196,0.65)', 'center');
  // three glyph index windows: large amber digits, the same amber for
  // every digit — the windows never reveal whether a digit is right
  const glyphs = ['LAMP', 'BELL', 'GATE'];
  glyphs.forEach((g, i) => {
    const wx = f.x + 22 + i * 54, wy = f.y + 44;
    drawGlyph(ctx, g, wx + 22, wy + 10);
    text(ctx, g, wx + 22, wy + 32, 'bold 10.5px Georgia, serif', P.cream, 'center');
    const d = s.dial[i];
    box(ctx, wx, wy + 38, 44, 36, '#0B100C', '#05090C', 2);
    box(ctx, wx, wy + 38, 44, 36, null, 'rgba(239,192,94,0.7)', 2);
    text(ctx, d === null ? '—' : String(d), wx + 22, wy + 67, 'bold 30px "Courier New", monospace', '#FFD06A', 'center');
  });
  if (s.safeOpen) {
    // the opened cavity sits behind the rings, which stay readable
    box(ctx, f.x + 24, f.y + 122, f.w - 48, 62, '#081014', '#04090C', 2);
    box(ctx, f.x + 24, f.y + 122, f.w - 48, 62, null, 'rgba(217,169,78,0.25)', 1);
  }
  // brass three-ring dial with engraved ticks
  const cx = f.x + f.w / 2, cy = f.y + 150;
  [37, 28, 19].forEach((r, i) => {
    const ring = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.4, 2, cx, cy, r);
    ring.addColorStop(0, i % 2 ? '#C49A42' : '#E8BE62');
    ring.addColorStop(1, i % 2 ? '#7A5C1E' : '#9A742F');
    ctx.fillStyle = ring;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4A3A08'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(58,42,8,0.75)';
    ctx.lineWidth = 1.6;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5));
      ctx.lineTo(cx + Math.cos(a) * (r - 1.5), cy + Math.sin(a) * (r - 1.5));
      ctx.stroke();
    }
    const d = s.dial[i];
    const ang = d === null ? -Math.PI / 2 : -Math.PI / 2 + d * (Math.PI * 2 / 10);
    ctx.strokeStyle = '#2E2004'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * (r - 9), cy + Math.sin(ang) * (r - 9));
    ctx.lineTo(cx + Math.cos(ang) * (r - 1), cy + Math.sin(ang) * (r - 1));
    ctx.stroke();
  });
  ctx.fillStyle = '#2E2004';
  ctx.beginPath(); ctx.arc(cx, cy, 5.4, 0, Math.PI * 2); ctx.fill();
  // index mark above the dial
  ctx.fillStyle = P.cream;
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy - 45); ctx.lineTo(cx + 5, cy - 45); ctx.lineTo(cx, cy - 38);
  ctx.closePath(); ctx.fill();
  // handle: plain brass whether the rings are set or not — only pulling
  // it reveals whether the routine was followed
  box(ctx, cx - 24, f.y + 190, 48, 14, P.brass, P.brassDark, 2);
  rect(ctx, cx - 24, f.y + 190, 48, 4, 'rgba(255,243,196,0.55)');
  if (s.safeOpen) {
    // brass plate riveted inside the cavity: the door dial's own glyphs
    // and digits, revealed only once the safe is open
    box(ctx, f.x + 26, f.y + 164, f.w - 52, 20, P.brass, P.brassDark, 1.5);
    ctx.fillStyle = '#5C4517';
    for (const rx of [f.x + 33, f.x + f.w - 33]) {
      ctx.beginPath(); ctx.arc(rx, f.y + 174, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, 'EMBER 4 · ASH 7 · TIDE 2', cx, f.y + 178.5, 'bold 12.5px Georgia, serif', '#3A2A08', 'center');
  }
  // maker's plate on the bottom rail, wholly inside the safe frame
  // with margin on every side — never clipped by the floor line
  box(ctx, cx - 44, f.y + f.h - 18, 88, 13, P.brassDark, '#5C4517', 1);
  text(ctx, 'KEEPER ONLY', cx, f.y + f.h - 8, 'bold 9.5px Georgia, serif', '#241708', 'center');
}

function drawGlyph(ctx, glyph, x, y) {
  ctx.save();
  ctx.strokeStyle = '#E8BE62'; ctx.fillStyle = '#E8BE62'; ctx.lineWidth = 2.2;
  if (glyph === 'LAMP') {
    ctx.beginPath(); ctx.arc(x, y + 2, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 9, y - 7); ctx.lineTo(x + 9, y - 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x, y - 11); ctx.stroke();
  } else if (glyph === 'BELL') {
    ctx.beginPath(); ctx.arc(x, y + 3, 7.5, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 9, y + 3); ctx.lineTo(x + 9, y + 3); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y + 7, 2.2, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeRect(x - 7.5, y - 7.5, 15, 15);
    ctx.beginPath(); ctx.moveTo(x, y - 7.5); ctx.lineTo(x, y + 7.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 7.5, y); ctx.lineTo(x + 7.5, y); ctx.stroke();
  }
  ctx.restore();
}

function drawCrates(ctx) {
  // stacked on top of the safe, clear of the dial and the door
  const c = ROOM.crates;
  shadow(ctx, c.x + 4, c.y + c.h - 4, 118, 8);
  box(ctx, c.x, c.y + 26, 78, 28, '#5C4023', '#241708', 2);
  grain(ctx, c.x, c.y + 26, 78, 28, '#241708', false, 641, 4);
  box(ctx, c.x + 42, c.y, 72, 27, '#4E3620', '#241708', 2);
  grain(ctx, c.x + 42, c.y, 72, 27, '#241708', false, 642, 4);
  ctx.strokeStyle = '#241708'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(c.x, c.y + 26); ctx.lineTo(c.x + 78, c.y + 54); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(c.x + 42, c.y); ctx.lineTo(c.x + 114, c.y + 27); ctx.stroke();
  text(ctx, 'FRAGILE', c.x + 78, c.y + 18, 'bold 11px Georgia, serif', '#E8BE62', 'center');
  // a rope coil with visible winding, lying on the lower crate's left end
  const rx = c.x + 20, ry = c.y + 40;
  ctx.strokeStyle = '#8A6F42'; ctx.lineWidth = 3.2;
  for (const r of [14, 10, 6]) {
    ctx.beginPath(); ctx.ellipse(rx, ry, r, r * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = '#6E5636'; ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(rx + 13, ry + 4);
  ctx.quadraticCurveTo(rx + 28, ry + 11, rx + 36, ry + 6);
  ctx.stroke();
}

function drawDoor(ctx, s) {
  const d = ROOM.door;
  shadow(ctx, d.x + 10, d.y + 10, d.w, d.h);
  box(ctx, d.x - 9, d.y - 9, d.w + 18, d.h + 9, P.woodDark, '#0E0702', 3);
  grain(ctx, d.x - 9, d.y - 9, d.w + 18, 12, '#0E0702', false, 701, 3);
  // worn brass trim so the frame reads against the dark boards
  box(ctx, d.x - 5, d.y - 5, d.w + 10, d.h + 5, null, 'rgba(217,169,78,0.55)', 2.5);
  box(ctx, d.x - 12, d.y - 12, d.w + 24, d.h + 12, null, 'rgba(217,169,78,0.22)', 1.5);
  let lockShift = 0;
  if (s.escaped) {
    // standing open: the door swung toward the viewer, foreshortened on
    // the left with its bolts still mounted; dawn over the pier beyond
    drawDawnOpening(ctx, d);
    box(ctx, d.x, d.y, 124, d.h, P.door, P.doorDark, 3);
    drawDoorPlanks(ctx, d.x, d.y, 124, d.h);
    box(ctx, d.x + 118, d.y, 8, d.h, '#0A1C1E', null, 0); // door edge
    lockShift = -52;
  } else if (locksOpened(s) === 3) {
    // ajar: dawn light spills through the gap
    const gap = 15;
    const dawn = ctx.createLinearGradient(d.x, 0, d.x + gap + 70, 0);
    dawn.addColorStop(0, P.dawn);
    dawn.addColorStop(1, 'rgba(247,223,168,0)');
    rect(ctx, d.x, d.y, gap + 70, d.h, dawn);
    box(ctx, d.x + gap, d.y, d.w - gap, d.h, P.door, P.doorDark, 3);
    drawDoorPlanks(ctx, d.x + gap, d.y, d.w - gap, d.h);
    drawDoorFurniture(ctx, d.x + gap, d.y, d.w - gap, d.h, s);
  } else {
    box(ctx, d.x, d.y, d.w, d.h, P.door, P.doorDark, 3);
    drawDoorPlanks(ctx, d.x, d.y, d.w, d.h);
    drawDoorFurniture(ctx, d.x, d.y, d.w, d.h, s);
  }
  drawLock1(ctx, s, lockShift);
  drawBoltLock(ctx, s, lockShift);
  drawLock3(ctx, s, lockShift);
  // lit EXIT sign above the door — always up, and nothing else is
  // anchored over it: the hint pill sits low right, the settlement
  // strip is inset to the left, so the sign reads in every state
  const ex = d.x + 80;
  glow(ctx, ex, d.y - 13, 110, 0.42);
  box(ctx, ex - 76, d.y - 26, 152, 26, '#0E4028', '#F0C86A', 2.6);
  text(ctx, 'EXIT · PIER 2', ex, d.y - 7.5, 'bold 17px Georgia, serif', '#C4FFA8', 'center');
}

// What the open doorway shows: dawn sky, the pier, the ferry still there.
function drawDawnOpening(ctx, d) {
  const x = d.x + 126, w = d.w - 126;
  const sky = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
  sky.addColorStop(0, '#FFE2A8');
  sky.addColorStop(0.45, '#FFF0C4');
  sky.addColorStop(0.72, '#FBD494');
  sky.addColorStop(1, '#E8B87E');
  rect(ctx, x, d.y, w, d.h, sky);
  ctx.fillStyle = '#FFDF8A';
  ctx.beginPath(); ctx.arc(x + w - 30, d.y + 132, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(217,169,78,0.7)'; ctx.lineWidth = 2.4; ctx.stroke();
  glow(ctx, x + w - 30, d.y + 132, 110, 0.62);
  // gulls
  ctx.strokeStyle = 'rgba(58,42,24,0.8)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (const [gx, gy, gs] of [[x + 24, d.y + 84, 9], [x + 52, d.y + 60, 7], [x + 34, d.y + 116, 6]]) {
    ctx.beginPath();
    ctx.moveTo(gx - gs, gy);
    ctx.quadraticCurveTo(gx - gs / 2, gy - gs * 0.7, gx, gy);
    ctx.quadraticCurveTo(gx + gs / 2, gy - gs * 0.7, gx + gs, gy);
    ctx.stroke();
  }
  // sea band and the ferry silhouette against the dawn
  const seaY = d.y + d.h - 168;
  rect(ctx, x, seaY, w, 74, '#7AA89A');
  ctx.strokeStyle = 'rgba(255,243,196,0.5)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 8 + (i % 2) * 22, seaY + 52 + i * 4);
    ctx.lineTo(x + 44 + (i % 2) * 22, seaY + 52 + i * 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#2E3A3E';
  ctx.beginPath();
  ctx.moveTo(x + 6, seaY + 30);
  ctx.lineTo(x + w - 4, seaY + 30);
  ctx.lineTo(x + w - 16, seaY + 46);
  ctx.lineTo(x + 18, seaY + 46);
  ctx.closePath(); ctx.fill();
  rect(ctx, x + 22, seaY + 8, w - 48, 22, '#2E3A3E');
  rect(ctx, x + w - 34, seaY - 12, 10, 22, '#2E3A3E');
  ctx.fillStyle = '#FFE2A8';
  for (let i = 0; i < 3; i++) rect(ctx, x + 28 + i * 20, seaY + 12, 12, 13, '#FFE2A8');
  // pier deck and posts in the foreground
  rect(ctx, x, d.y + d.h - 94, w, 94, '#33220F');
  grain(ctx, x, d.y + d.h - 94, w, 94, '#170D05', false, 702, 6);
  for (const py of [d.y + d.h - 70, d.y + d.h - 44, d.y + d.h - 20]) {
    rect(ctx, x, py, w, 2.4, 'rgba(10,5,2,0.8)');
  }
  for (let px = x + 10; px < x + w; px += 30) rect(ctx, px, d.y + d.h - 94, 4, 94, 'rgba(20,11,4,0.7)');
  // dawn spilling wide across the office floor — the payoff shot's
  // brightest shape, reaching halfway across the room
  ctx.save();
  ctx.globalAlpha = 0.42;
  ctx.fillStyle = P.dawn;
  ctx.beginPath();
  ctx.moveTo(d.x + 40, d.y + d.h);
  ctx.lineTo(d.x + d.w, d.y + d.h);
  ctx.lineTo(d.x + d.w - 90, 736);
  ctx.lineTo(d.x - 320, 736);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.moveTo(d.x + 126, d.y + 120);
  ctx.lineTo(d.x + d.w, d.y + 120);
  ctx.lineTo(d.x + 68, 736);
  ctx.lineTo(d.x - 112, 736);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  glow(ctx, d.x + 180, d.y + 300, 240, 0.34);
}

function drawDoorPlanks(ctx, x, y, w, h) {
  for (let px = x + 6; px < x + w - 4; px += 38) {
    rect(ctx, px, y + 4, 2, h - 8, 'rgba(6,18,20,0.65)');
    rect(ctx, px + 2, y + 4, 1, h - 8, 'rgba(157,179,172,0.10)');
  }
  grain(ctx, x, y, w, h, '#0A1C1E', true, 703, 14);
  // iron strap hinges and bands
  for (const by of [y + 44, y + h - 64]) {
    rect(ctx, x, by, w, 13, '#141A1E');
    rect(ctx, x, by + 2, w, 2.4, 'rgba(191,216,210,0.25)');
    ctx.fillStyle = 'rgba(191,216,210,0.55)';
    for (let rx = x + 14; rx < x + w - 6; rx += 30) {
      ctx.beginPath(); ctx.arc(rx, by + 6.5, 2.4, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawDoorFurniture(ctx, x, y, w, h, s) {
  // porthole near the top: night glass, one moon glint
  const px = x + w / 2, py = y + 30;
  ctx.fillStyle = P.brassDark;
  ctx.beginPath(); ctx.arc(px, py, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5C4517'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#0E2A38';
  ctx.beginPath(); ctx.arc(px, py, 12.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#E8EFE6';
  ctx.beginPath(); ctx.arc(px - 4, py - 4, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(217,169,78,0.9)';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(px + Math.cos(a) * 14.8, py + Math.sin(a) * 14.8, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  // ring handle on the right stile
  ctx.strokeStyle = P.brass; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + w - 26, y + 300, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = P.brassDark;
  ctx.beginPath(); ctx.arc(x + w - 26, y + 284, 6, 0, Math.PI * 2); ctx.fill();
}

// The lock column is the frame's hero: big brass medallion plates and
// engraved status nameplates that read LOCKED amber / OPEN green at
// tile size.
function boltPlate(ctx, x, y, n, label) {
  const grad = ctx.createLinearGradient(x - 8, y, x - 8, y + 26);
  grad.addColorStop(0, '#F7D98A');
  grad.addColorStop(1, '#D9A94E');
  box(ctx, x - 8, y, 128, 26, grad, '#7A5C1E', 2);
  text(ctx, `${n} · ${label}`, x + 56, y + 19, 'bold 15.5px Georgia, serif', '#3A2A08', 'center');
}

// Diegetic status hardware: a rectangular iron nameplate screwed to the
// lock panel — square corners, brass rim, inset hairline, slotted screw
// heads in the corners, and paint-filled engraved lettering (dark cut
// shadow under amber LOCKED/PINNED or green OPEN). Same centres and
// legibility as the old UI pills, but it reads as part of the lock.
function statusPlate(ctx, cx, cy, label, open) {
  const w = label.length > 5 ? 98 : 80, h = 25;
  const x = cx - w / 2, y = cy - h / 2;
  const iron = ctx.createLinearGradient(x, y, x, y + h);
  if (open) { iron.addColorStop(0, '#2C4A2E'); iron.addColorStop(0.5, '#1E3A24'); iron.addColorStop(1, '#12240F'); }
  else { iron.addColorStop(0, '#4A3420'); iron.addColorStop(0.5, '#38260F'); iron.addColorStop(1, '#241708'); }
  box(ctx, x, y, w, h, iron, open ? '#9AE87E' : '#EFC05E', 2.2);
  box(ctx, x + 3.5, y + 3.5, w - 7, h - 7, null, open ? 'rgba(154,232,126,0.45)' : 'rgba(239,192,94,0.45)', 1);
  // slotted screw heads, slots at fixed angles like real hardware
  const screws = [[x + 8, y + 8, 0.6], [x + w - 8, y + 8, -0.4], [x + 8, y + h - 8, -0.9], [x + w - 8, y + h - 8, 0.3]];
  for (const [sx, sy, a] of screws) {
    const head = ctx.createRadialGradient(sx - 1, sy - 1, 0.4, sx, sy, 3.4);
    head.addColorStop(0, '#F7D98A');
    head.addColorStop(1, '#9A742F');
    ctx.fillStyle = head;
    ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5C4517'; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.strokeStyle = '#3A2A08'; ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(sx - Math.cos(a) * 2.4, sy - Math.sin(a) * 2.4);
    ctx.lineTo(sx + Math.cos(a) * 2.4, sy + Math.sin(a) * 2.4);
    ctx.stroke();
  }
  // engraved lettering: the dark cut first, paint fill on top
  text(ctx, label, cx, cy + 6.4, 'bold 15px Georgia, serif', 'rgba(0,0,0,0.75)', 'center');
  text(ctx, label, cx, cy + 5.4, 'bold 15px Georgia, serif', open ? '#B8FF9A' : '#FFD98A', 'center');
}

function drawLock1(ctx, s, dx = 0) {
  const x = 1072 + dx, y = 128;
  glow(ctx, x + 56, y + 62, 104, 0.34);
  boltPlate(ctx, x, y, 1, 'PADLOCK');
  box(ctx, x - 4, y + 30, 120, 17, '#384A54', '#0E1418', 2);
  rivets(ctx, x + 4, y + 38.5, 104, 0, 30);
  if (s.padlockOpen) {
    // padlock hanging open on its shackle from the left staple, body
    // dropped and swung clear — a shape change that reads at tile size
    ctx.save();
    ctx.translate(x + 16, y + 47);
    ctx.rotate(0.35);
    ctx.strokeStyle = '#F0C86A'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(0, 0, 17, Math.PI * 0.75, Math.PI * 2.15); ctx.stroke();
    const body = ctx.createLinearGradient(-20, 0, 20, 0);
    body.addColorStop(0, '#B8893A');
    body.addColorStop(0.5, '#F7D98A');
    body.addColorStop(1, '#9A742F');
    box(ctx, -20, 13, 40, 38, body, P.brassDark, 2.4);
    ctx.fillStyle = '#241708';
    ctx.beginPath(); ctx.arc(0, 29, 5.4, 0, Math.PI * 2); ctx.fill();
    rect(ctx, -2.5, 32, 5, 9, '#241708');
    ctx.restore();
    statusPlate(ctx, x + 72, y + 76, 'OPEN', true);
  } else {
    ctx.strokeStyle = '#F0C86A'; ctx.lineWidth = 8.4;
    ctx.beginPath(); ctx.arc(x + 56, y + 66, 19, Math.PI, 0); ctx.stroke();
    const body = ctx.createLinearGradient(x + 31, 0, x + 81, 0);
    body.addColorStop(0, '#B8893A');
    body.addColorStop(0.5, '#F7D98A');
    body.addColorStop(1, '#9A742F');
    box(ctx, x + 31, y + 66, 50, 42, body, '#7A5C1E', 2.4);
    rect(ctx, x + 31, y + 66, 50, 6, 'rgba(255,243,196,0.55)');
    ctx.fillStyle = '#241708';
    ctx.beginPath(); ctx.arc(x + 56, y + 83, 6, 0, Math.PI * 2); ctx.fill();
    rect(ctx, x + 53.5, y + 86, 5, 10, '#241708');
    statusPlate(ctx, x + 56, y + 126, 'LOCKED', false);
  }
}

// Lock 2: a keyed bolt — brass keyway, sliding bolt bar, no digit grid.
function drawBoltLock(ctx, s, dx = 0) {
  const x = 1064 + dx, y = 292;
  glow(ctx, x + 64, y + 74, 116, 0.34);
  boltPlate(ctx, x + 8, y, 2, 'BOLT');
  const iron = ctx.createLinearGradient(x, 0, x + 128, 0);
  iron.addColorStop(0, '#2C3A42');
  iron.addColorStop(0.5, '#42565F');
  iron.addColorStop(1, '#24323A');
  box(ctx, x, y + 30, 128, 98, iron, '#05090C', 2.4);
  box(ctx, x + 3, y + 33, 122, 92, null, s.boltOpen ? 'rgba(154,232,126,0.95)' : 'rgba(239,192,94,0.85)', 3);
  rivets(ctx, x + 9, y + 36, 110, 83, 36);
  // bolt slot, then the bar in it: shot right into the far guide when
  // locked; drawn back short and green when open, the empty slot and
  // the empty far guide showing — the same open language as Lock 3
  box(ctx, x + 8, y + 44, 112, 19, '#0B100C', '#05090C', 1.5);
  if (s.boltOpen) {
    box(ctx, x + 10, y + 46, 44, 15, '#8EDB74', P.brassDark, 1.5);
    rect(ctx, x + 10, y + 46, 44, 3.4, 'rgba(255,243,196,0.5)');
  } else {
    const bar = ctx.createLinearGradient(0, y + 44, 0, y + 63);
    bar.addColorStop(0, '#A8C2CC');
    bar.addColorStop(0.5, '#6E8A96');
    bar.addColorStop(1, '#42565F');
    box(ctx, x + 36, y + 44, 84, 19, bar, '#0E1418', 2);
  }
  box(ctx, x + 8, y + 40, 15, 27, P.steelDark, '#0E1418', 1.5);
  box(ctx, x + 105, y + 40, 15, 27, P.steelDark, '#0E1418', 1.5);
  // keyway escutcheon; its ring turns green once the bolt is drawn
  const esc = ctx.createRadialGradient(x + 58, y + 76, 2, x + 64, y + 82, 20);
  esc.addColorStop(0, '#F7D98A');
  esc.addColorStop(1, '#C49A42');
  ctx.fillStyle = esc;
  ctx.beginPath(); ctx.arc(x + 64, y + 82, 19, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = s.boltOpen ? '#9AE87E' : '#7A5C1E'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#241708';
  ctx.beginPath(); ctx.arc(x + 64, y + 77, 5.4, 0, Math.PI * 2); ctx.fill();
  rect(ctx, x + 61.5, y + 80, 5, 12, '#241708');
  if (s.boltOpen) statusPlate(ctx, x + 64, y + 115, 'OPEN', true);
  else statusPlate(ctx, x + 64, y + 115, 'LOCKED', false);
}

// Lock 3: the door dial bolt — three ring windows and a pull bar. The
// windows sit at x=1080+i*34, y=490, 30×26 (keypad.js owns the clicks).
// Its rings are ember/ash/tide, not the safe's lamp/bell/gate, so the
// two dials never read as one mechanism. The names sit centred under
// their windows on clean iron — no glyph strokes crossing the text —
// with clear air between the windows, the names and the pinned row.
function drawLock3(ctx, s, dx = 0) {
  const x = 1072 + dx, y = 462;
  glow(ctx, x + 56, y + 66, 112, 0.34);
  boltPlate(ctx, x, y, 3, 'DIAL');
  const iron = ctx.createLinearGradient(x - 8, 0, x + 120, 0);
  iron.addColorStop(0, '#2C3A42');
  iron.addColorStop(0.5, '#42565F');
  iron.addColorStop(1, '#24323A');
  box(ctx, x - 8, y + 28, 128, 94, iron, '#05090C', 2.4);
  box(ctx, x - 5, y + 31, 122, 88, null, s.dialBoltOpen ? 'rgba(154,232,126,0.95)' : 'rgba(239,192,94,0.85)', 3);
  const glyphs = ['EMBER', 'ASH', 'TIDE'];
  glyphs.forEach((g, i) => {
    const wx = 1080 + dx + i * 34, wy = 490;
    const d = s.doorDial[i];
    box(ctx, wx, wy, 30, 26, s.boltOpen ? '#0B100C' : '#222E34', '#05090C', 1.5);
    box(ctx, wx, wy, 30, 26, null, s.dialBoltOpen ? 'rgba(154,232,126,0.95)' : s.boltOpen ? 'rgba(239,192,94,0.8)' : 'rgba(180,200,190,0.45)', 2);
    text(ctx, d === null ? '—' : String(d), wx + 15, wy + 20, 'bold 21px "Courier New", monospace', s.boltOpen ? '#FFD06A' : '#93A89C', 'center');
    text(ctx, g, wx + 15, wy + 38, 'bold 9.5px Georgia, serif', P.cream, 'center');
  });
  // pull bar in its slot: shot right when locked, retracted left with
  // the empty slot showing when the bolt is drawn
  box(ctx, x + 10, y + 98, 92, 17, '#0B100C', '#05090C', 1.5);
  const px = s.dialBoltOpen ? x + 12 : x + 38;
  box(ctx, px, y + 100, 62, 13, s.dialBoltOpen ? '#8EDB74' : P.brass, P.brassDark, 1.5);
  rect(ctx, px, y + 100, 62, 3.4, 'rgba(255,243,196,0.5)');
  if (s.dialBoltOpen) statusPlate(ctx, x + 56, y + 82, 'OPEN', true);
  else statusPlate(ctx, x + 56, y + 82, s.boltOpen ? 'PULL' : 'PINNED', false);
}

// Moonlight shaft from the window, lamp warmth, and a vignette that
// presses the corners down — the unease is in the edges.
function drawLightAndVignette(ctx, s) {
  // moonlight shaft falling from the window across desk and rug
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = '#CFE8E0';
  ctx.beginPath();
  ctx.moveTo(96, 106);
  ctx.lineTo(392, 106);
  ctx.lineTo(640, 640);
  ctx.lineTo(280, 640);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.07;
  ctx.beginPath();
  ctx.moveTo(150, 106);
  ctx.lineTo(330, 106);
  ctx.lineTo(540, 640);
  ctx.lineTo(340, 640);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  glow(ctx, 240, 428, 190, 0.16); // banker's lamp spill
  glow(ctx, 667, 300, 380, 0.13); // hanging lamp body of light
  glow(ctx, 341, 352, 170, 0.12); // poster pool
  glow(ctx, 687, 229, 150, 0.11); // tide table pool
  glow(ctx, 956, 128, 140, 0.11); // clock pool
  glow(ctx, 93, 555, 150, 0.12); // logbooks pool
  glow(ctx, 1128, 360, 280, 0.14); // lock column pool
  const v = ctx.createRadialGradient(640, 380, 420, 640, 400, 900);
  v.addColorStop(0, 'rgba(2,8,10,0)');
  v.addColorStop(0.78, 'rgba(2,8,10,0.04)');
  v.addColorStop(1, 'rgba(2,8,10,0.20)');
  rect(ctx, 0, 58, 1280, 678, v);
}

function drawKeypadOverlay(ctx, s) {
  if (!s.keypadTarget) return;
  box(ctx, 486, 612, 308, 32, 'rgba(10,16,18,0.92)', P.brass, 2);
  text(ctx, 'Cash drawer — type 4 digits (Esc to step back)', 640, 633, 'bold 13.5px Georgia, serif', P.cream, 'center');
}

function drawFocusRing(ctx, id) {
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
    hint: { x: 1120, y: 676, w: 144, h: 48 },
  };
  const r = rects[id];
  if (!r) return;
  ctx.strokeStyle = P.timerAmber;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 5]);
  ctx.strokeRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
  ctx.setLineDash([]);
}
