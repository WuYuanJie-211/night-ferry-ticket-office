// Night Ferry Ticket Office — boot and render loop.
// One job: create state (or a staged screenshot state), wire input, and
// draw room + HUD every frame while the engine clock runs.

import { createState, tick } from './state.js';
import { drawRoom } from './room.js';
import { drawHud } from './hud.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const staged = shotName ? stageShot(shotName) : null;

let state = staged ?? createState();
let view = { focusId: null };

function wireInput() {
  view = createInput(canvas, state, {
    onMessage: (msg) => { if (status) status.textContent = msg; },
    onRestart: () => {
      state = createState();
      wireInput();
      if (status) status.textContent = state.message;
    },
  });
}

if (!staged) wireInput();
if (status) status.textContent = state.message;

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!staged) tick(state, dt);
  drawRoom(ctx, state, view);
  drawHud(ctx, state, view);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
