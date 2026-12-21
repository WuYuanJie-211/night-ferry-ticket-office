// Night Ferry Ticket Office — screenshot staging.
// One job: pose one continuous run at four moments by calling the game's own
// action functions and advancing the engine clock between them, so every
// number on screen (timer, locks, inventory, wrong tries) is engine-true.

import { createState, advance, activate, pressDigit, cycleDial, cycleDoorDial, useHint } from './state.js';

function typeCode(s, code) {
  for (const d of code) pressDigit(s, d);
}

function setRing(s, ring, value) {
  // cycle from unset (null -> 0 on first up-click) up to the target digit;
  // rings are set in logbook order, as the keeper's order requires
  for (let i = 0; i <= value; i++) cycleDial(s, ring, 1);
}

function setDoorRing(s, ring, value) {
  for (let i = 0; i <= value; i++) cycleDoorDial(s, ring, 1);
}

// The shared run prefix: fern -> brass key -> desk drawer -> three finds.
function prefixToDrawer(s) {
  advance(s, 22);
  activate(s, 'plant');
  advance(s, 16);
  activate(s, 'deskDrawer');
  advance(s, 4);
}

// 1-cover: t=0:42, locks 0/3, four finds, drawer open, everything else shut.
export function stageCover() {
  const s = createState();
  prefixToDrawer(s);
  return s; // elapsed 42
}

// 2-keypad: two wrong codes, then 2110; padlock opened. t=2:10, locks 1/3.
export function stageKeypad() {
  const s = stageCover();
  advance(s, 26);
  activate(s, 'cashKeypad');
  typeCode(s, '1234'); // wrong try 1
  advance(s, 9);
  typeCode(s, '2010'); // wrong try 2
  advance(s, 11);
  typeCode(s, '2110'); // cash drawer opens: padlock key + ink ribbon
  advance(s, 16);
  activate(s, 'lock1');
  advance(s, 26);
  return s; // elapsed 130
}

// 3-dial: page cleared, safe rings set 4-7-2 in order, handle not yet
// pulled. The player stalls, takes the hint, stalls again — at t=4:38 the
// hint text and the amber HINT pill are both on screen.
export function stageDial() {
  const s = stageKeypad();
  advance(s, 12);
  activate(s, 'logbook'); // ink ribbon lifts the smudge
  advance(s, 8);
  setRing(s, 0, 4);
  advance(s, 4);
  setRing(s, 1, 7);
  advance(s, 4);
  setRing(s, 2, 2); // elapsed 158, rings set by the routine
  advance(s, 60); // stall: the hint button appears
  useHint(s); // the one hint the settlement will count
  advance(s, 60); // stall again: the pill returns, hint text still up
  return s; // elapsed 278
}

// 4-escaped: safe -> bolt key -> Lock 2 -> door dial 4-7-2 -> Lock 3 -> out.
export function stageEscaped() {
  const s = stageDial();
  advance(s, 12);
  activate(s, 'safeHandle');
  advance(s, 14);
  activate(s, 'lock2'); // bolt key draws the keyed bolt, dial unpins
  advance(s, 18);
  setDoorRing(s, 0, 4);
  setDoorRing(s, 1, 7);
  setDoorRing(s, 2, 2);
  advance(s, 20);
  activate(s, 'lock3'); // dial bolt draws
  advance(s, 23);
  activate(s, 'door'); // the clock stops on the threshold: 6:05
  return s; // elapsed 365
}

export const SHOTS = {
  cover: stageCover,
  keypad: stageKeypad,
  dial: stageDial,
  escaped: stageEscaped,
};

export function stageShot(name) {
  const fn = SHOTS[name];
  return fn ? fn() : null;
}
