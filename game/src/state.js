// Night Ferry Ticket Office — game state and the clue-chain rules.
// One job: every rule about what can happen next. No DOM, no canvas: the
// browser modules render this state, and the node playtest drives it directly.

import { CHAIN, ITEMS } from './config.js';

export function createState() {
  return {
    elapsed: 0, // engine seconds since the run began; the timer reads this
    lastChangeAt: 0, // elapsed at the last state change or correct input
    inventory: [], // item ids in pickup order
    selected: null, // inventory item id currently held ready
    potSearched: false,
    deskDrawerOpen: false,
    cashOpen: false,
    cashLockedOut: false,
    keypadTarget: null, // 'cash' | 'door' | null
    keypadEntry: '',
    wrongTries: 0,
    padlockOpen: false, // Lock 1
    doorBoltOpen: false, // Lock 2
    dialBoltOpen: false, // Lock 3
    pageCleared: false, // ink ribbon used on the logbook page
    dial: [null, null, null], // lamp / bell / gate windows, null = unset
    safeOpen: false,
    escaped: false,
    hintsUsed: 0,
    hintText: '',
    message: 'The last boat leaves at 21:—. The office door is bolted three ways.',
    messageAt: 0,
    press: null, // { id, at } for click-weight animation
    pickup: null, // { item, fromX, fromY, at } for the fly-to-inventory animation
    keypadDimUntil: -1, // wrong-code display dimming, in elapsed seconds
    stage: 'start',
  };
}

export function locksOpened(s) {
  return (s.padlockOpen ? 1 : 0) + (s.doorBoltOpen ? 1 : 0) + (s.dialBoltOpen ? 1 : 0);
}

export function has(s, item) {
  return s.inventory.includes(item);
}

export function formatClock(seconds) {
  const t = Math.max(0, Math.floor(seconds));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}

export function objectiveFor(s) {
  if (s.escaped) return 'Out. The ferry is still at the pier.';
  if (locksOpened(s) === 3) return 'All three bolts are open. Push the door.';
  if (s.safeOpen && !s.dialBoltOpen) return 'The bolt key fits the lowest bolt.';
  if (s.pageCleared && !s.safeOpen) {
    return s.dial.every((d, i) => d === CHAIN.dialSolution[i])
      ? 'The rings are set by the routine. The safe handle should turn.'
      : 'Set the safe rings by the evening routine.';
  }
  if (s.padlockOpen && !s.pageCleared) return 'The torn page is smudged. Something could lift the ink.';
  if (s.cashOpen && !s.padlockOpen) return 'The small key should fit the brass padlock.';
  // Until the cash drawer opens, the standing objective holds; the message
  // line carries the step-by-step guidance.
  return 'Find a way out before the last ferry.';
}

// A hint is offered only after a real stall: 60s with no state change.
export function hintVisible(s) {
  return !s.escaped && s.elapsed - s.lastChangeAt >= CHAIN.hintStallSeconds;
}

export function stallHint(s) {
  if (!s.potSearched) return 'Sunlight catches something small under the fern leaves.';
  if (!s.deskDrawerOpen) return 'The brass key looks desk-drawer sized.';
  if (!s.cashOpen) return 'One number is torn in two places: the poster kept the hour, the stub kept the minutes.';
  if (!s.padlockOpen) return 'The cash drawer held a key. The top bolt is a padlock.';
  if (!s.pageCleared) return 'An ink ribbon can lift a smudge when it is pressed, not typed.';
  if (!s.safeOpen) return 'The routine runs lamp, then bell, then gate — set the rings in that order.';
  if (!s.doorBoltOpen) return 'The door keypad asks for the same four digits as the cash drawer.';
  if (!s.dialBoltOpen) return 'The safe held the last bolt key.';
  return 'The door is only held by habit now. Push it.';
}

function say(s, text) {
  s.message = text;
  s.messageAt = s.elapsed;
}

function changed(s) {
  s.lastChangeAt = s.elapsed;
  s.hintText = '';
}

function give(s, item, fromX, fromY) {
  if (!has(s, item)) s.inventory.push(item);
  s.pickup = { item, fromX, fromY, at: s.elapsed };
  changed(s);
}

function refuse(s, text) {
  say(s, text);
  return { ok: false, sound: 'refuse' };
}

// --- engine clock -----------------------------------------------------------

export function advance(s, seconds) {
  if (!s.escaped) s.elapsed += seconds;
  return s;
}

export function tick(s, dt) {
  if (!s.escaped) s.elapsed += dt;
}

// --- actions (each returns { ok, sound }) -----------------------------------

export function searchPot(s) {
  if (s.potSearched) return refuse(s, 'Only damp soil and fern roots now.');
  s.potSearched = true;
  give(s, 'brassKey', 560, 540);
  say(s, 'Under the top leaf: a brass key, glinting in the sun shaft.');
  s.stage = 'key';
  return { ok: true, sound: 'pickup' };
}

export function openDeskDrawer(s) {
  if (s.deskDrawerOpen) return refuse(s, 'The drawer is already open and empty of secrets.');
  if (!has(s, 'brassKey')) return refuse(s, 'Locked. The keyhole is brass, and small.');
  s.deskDrawerOpen = true;
  give(s, 'stub', 300, 540);
  give(s, 'page', 320, 545);
  give(s, 'card', 340, 550);
  say(s, 'Inside: a ticket stub torn at ":10", a logbook page, and a routine card.');
  s.stage = 'drawer';
  return { ok: true, sound: 'clunk' };
}

export function searchRug(s) {
  say(s, 'Dust, a ferry token from last winter, and nothing that opens anything.');
  return { ok: true, sound: 'soft' };
}

export function readPoster(s) {
  say(s, 'NIGHT FERRY — 19:40, 20:10, 20:40, 21:—. The last minutes are torn away.');
  return { ok: true, sound: 'soft' };
}

export function readLogbook(s) {
  if (s.pageCleared) {
    say(s, 'The cleared page reads: lamp 18:20, bell 19:00, gate 19:30.');
  } else if (has(s, 'page')) {
    say(s, 'The torn page, smudged: "the hour on the poster, the minutes on the stub…"');
  } else {
    say(s, 'The logbook\'s right page is torn out. The left page ends mid-sentence.');
  }
  return { ok: true, sound: 'soft' };
}

export function useRibbonOnPage(s) {
  if (!has(s, 'ribbon')) return refuse(s, 'The smudge needs something that lifts ink. Bare fingers would tear it.');
  if (!has(s, 'page')) return refuse(s, 'There is no page to clear yet.');
  if (s.pageCleared) return refuse(s, 'The page is already legible.');
  s.pageCleared = true;
  changed(s);
  say(s, 'Pressed flat, the ribbon lifts the smudge: lamp 18:20, bell 19:00, gate 19:30.');
  s.stage = 'cleared';
  return { ok: true, sound: 'chime' };
}

export function openPadlock(s) {
  if (s.padlockOpen) return refuse(s, 'The padlock already hangs open.');
  if (!has(s, 'padlockKey')) return refuse(s, 'A heavy brass padlock. It wants its own small key.');
  s.padlockOpen = true;
  changed(s);
  say(s, 'Click. Lock 1 of 3 hangs open.');
  s.stage = 'lock1';
  return { ok: true, sound: 'clunk' };
}

export function openDialBolt(s) {
  if (s.dialBoltOpen) return refuse(s, 'The lowest bolt is already drawn.');
  if (!has(s, 'boltKey')) return refuse(s, 'The lowest bolt turns only with the safe\'s key.');
  s.dialBoltOpen = true;
  changed(s);
  say(s, 'The bolt key turns. Lock 3 of 3 is open.');
  s.stage = 'lock3';
  return { ok: true, sound: 'clunk' };
}

export function pushDoor(s) {
  if (s.escaped) return refuse(s, 'You are already on the pier.');
  if (locksOpened(s) < 3) {
    return refuse(s, `The door gives ${locksOpened(s)} bolt${locksOpened(s) === 1 ? '' : 's'} of slack, then stops.`);
  }
  s.escaped = true;
  changed(s);
  say(s, 'Dawn air, gulls, and the ferry still at the pier.');
  s.stage = 'escaped';
  return { ok: true, sound: 'chime' };
}

// --- keypad -----------------------------------------------------------------

export function openKeypad(s, target) {
  if (target === 'cash') {
    if (s.cashOpen) return refuse(s, 'The cash drawer stands open.');
    if (s.cashLockedOut) return refuse(s, 'The keypad has given up on you for this shift.');
  }
  if (target === 'door' && s.doorBoltOpen) return refuse(s, 'The door keypad bolt is already open.');
  s.keypadTarget = target;
  s.keypadEntry = '';
  say(s, target === 'cash' ? 'Four digits. The display waits.' : 'The door keypad wants four digits.');
  return { ok: true, sound: 'click' };
}

export function closeKeypad(s) {
  s.keypadTarget = null;
  s.keypadEntry = '';
}

export function pressDigit(s, digit) {
  if (!s.keypadTarget) return { ok: false, sound: 'refuse' };
  if (s.keypadEntry.length >= 4) return { ok: false, sound: 'refuse' };
  s.keypadEntry += String(digit);
  if (s.keypadEntry.length === 4) return submitKeypad(s);
  return { ok: true, sound: 'click' };
}

export function submitKeypad(s) {
  const target = s.keypadTarget;
  const entry = s.keypadEntry;
  s.keypadEntry = '';
  if (entry === CHAIN.keypadCode) {
    changed(s);
    if (target === 'cash') {
      s.cashOpen = true;
      s.keypadTarget = null;
      give(s, 'padlockKey', 674, 560);
      give(s, 'ribbon', 694, 570);
      say(s, 'The cash drawer slides open: a padlock key and an ink ribbon.');
      s.stage = 'cash';
    } else {
      s.doorBoltOpen = true;
      s.keypadTarget = null;
      say(s, 'The middle bolt draws back. Lock 2 of 3 is open.');
      s.stage = 'lock2';
    }
    return { ok: true, sound: 'chime' };
  }
  s.wrongTries += 1;
  s.keypadDimUntil = s.elapsed + 0.4;
  if (target === 'cash' && s.wrongTries >= CHAIN.maxWrongTries) {
    s.cashLockedOut = true;
    s.keypadTarget = null;
    say(s, 'Thirty wrong tries. The keypad locks itself for the shift.');
  } else {
    say(s, 'The display dims. No chime, no mercy.');
  }
  return { ok: false, sound: 'refuse' };
}

// --- safe dial ---------------------------------------------------------------

export function cycleDial(s, ring, dir = 1) {
  if (s.safeOpen) return refuse(s, 'The safe is open; the rings spin free.');
  const cur = s.dial[ring];
  const next = cur === null ? (dir > 0 ? 0 : 9) : (cur + dir + 10) % 10;
  s.dial[ring] = next;
  changed(s);
  const glyph = CHAIN.dialGlyphs[ring];
  if (next === CHAIN.dialSolution[ring]) {
    say(s, `The ${glyph} ring snaps home: ${next}.`);
    return { ok: true, sound: 'snap' };
  }
  say(s, `The ${glyph} ring turns to ${next}.`);
  return { ok: true, sound: 'click' };
}

export function dialReady(s) {
  return s.dial.every((d, i) => d === CHAIN.dialSolution[i]);
}

export function openSafe(s) {
  if (s.safeOpen) return refuse(s, 'The safe stands open and empty.');
  if (!dialReady(s)) return refuse(s, 'The handle refuses. The rings are not set by the routine.');
  s.safeOpen = true;
  give(s, 'boltKey', 894, 520);
  say(s, 'The safe opens on one thing: the last bolt key.');
  s.stage = 'safe';
  return { ok: true, sound: 'clunk' };
}

// --- hint / selection / wrong-item refusals ---------------------------------

export function useHint(s) {
  if (!hintVisible(s)) return refuse(s, 'No hint yet — the room expects you to look a little longer.');
  s.hintsUsed += 1;
  s.hintText = stallHint(s);
  say(s, s.hintText);
  return { ok: true, sound: 'soft' };
}

export function selectItem(s, item) {
  s.selected = s.selected === item ? null : item;
  return { ok: true, sound: 'click' };
}

const WRONG_USE = {
  brassKey: 'The brass key fits a desk-sized lock, not this.',
  stub: 'The stub is evidence, not a tool. ":10", and the hour torn off.',
  page: 'The page only needs reading — once the smudge is lifted.',
  card: 'Lamp 4, bell 7, gate 2. The order column is smudged.',
  padlockKey: 'This small key is cut for a padlock shackle.',
  ribbon: 'The ribbon lifts ink from paper. It does nothing here.',
  boltKey: 'The bolt key turns one bolt: the lowest.',
};

export function useSelectedOn(s, target) {
  const item = s.selected;
  if (!item) return null;
  if (item === 'brassKey' && target === 'deskDrawer') return openDeskDrawer(s);
  if (item === 'ribbon' && (target === 'logbook' || target === 'page')) return useRibbonOnPage(s);
  if (item === 'padlockKey' && target === 'lock1') return openPadlock(s);
  if (item === 'boltKey' && target === 'lock3') return openDialBolt(s);
  return refuse(s, WRONG_USE[item] ?? 'That does not belong there.');
}

// Central hotspot activation: input.js and shots.js both come through here,
// so staging exercises exactly the rules a player hits.
export function activate(s, id) {
  s.press = { id, at: s.elapsed };
  if (s.selected) {
    const r = useSelectedOn(s, id);
    if (r && r.ok) { s.selected = null; return r; }
    if (r && !r.ok && id !== 'hint') return r;
  }
  switch (id) {
    case 'poster': return readPoster(s);
    case 'logbook': return has(s, 'ribbon') && has(s, 'page') && !s.pageCleared ? useRibbonOnPage(s) : readLogbook(s);
    case 'deskDrawer': return openDeskDrawer(s);
    case 'plant': return searchPot(s);
    case 'rug': return searchRug(s);
    case 'cashKeypad': return openKeypad(s, 'cash');
    case 'safeHandle': return openSafe(s);
    case 'lock1': return openPadlock(s);
    case 'doorKeypad': return openKeypad(s, 'door');
    case 'lock3': return openDialBolt(s);
    case 'door': return pushDoor(s);
    case 'hint': return useHint(s);
    default: return refuse(s, 'Nothing to do there.');
  }
}

export function settlementStats(s) {
  return {
    time: formatClock(s.elapsed),
    seconds: Math.floor(s.elapsed),
    locks: locksOpened(s),
    hints: s.hintsUsed,
    wrongTries: s.wrongTries,
    itemsFound: s.inventory.length,
  };
}

export function itemName(id) {
  return ITEMS[id]?.name ?? id;
}
