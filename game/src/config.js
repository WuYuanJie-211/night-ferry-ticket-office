// Night Ferry Ticket Office — palette, room geometry and the clue-chain constants.
// One job: every number the other modules agree on lives here.

export const VIEW = { width: 1280, height: 800 };

export const PALETTE = {
  wallTop: '#EBD9A6',
  wallBottom: '#C9B07C',
  wallShade: '#B49B68',
  floor: '#8A6B4D',
  plank: '#6F5339',
  shadow: 'rgba(44,56,50,0.30)',
  glass: '#B8D6D2',
  sea: '#7E9C9B',
  seaDeep: '#5F7F7E',
  ferryHull: '#26333F',
  ferryLit: '#F5C860',
  door: '#3E5658',
  doorDark: '#2E4244',
  brass: '#C9A24B',
  brassDark: '#9A7A33',
  rust: '#A5472F',
  rustDark: '#7E3520',
  paper: '#F2ECE0',
  paperShade: '#E2D8C4',
  ink: '#3A3630',
  timerAmber: '#E0A030',
  fern: '#4F6B46',
  fernDark: '#3A5234',
  iron: '#3B3F45',
  ironDark: '#26292E',
  steel: '#6E7A80',
  steelDark: '#4C565C',
  wood: '#7A5A3C',
  woodDark: '#5C4229',
  dawn: '#F7DFA8',
  dawnSky: '#F2C98A',
};

// Room geometry (canvas pixels, straight-on elevation). Floor band starts at
// y=640; the inventory strip is the bottom 64px.
export const ROOM = {
  hudHeight: 58,
  floorTop: 640,
  inventoryTop: 736,
  window: { x: 44, y: 92, w: 392, h: 352 },
  poster: { x: 298, y: 268, w: 118, h: 162 },
  desk: { x: 196, y: 462, w: 300, h: 178 },
  logbook: { x: 372, y: 428, w: 120, h: 52 },
  deskDrawer: { x: 232, y: 516, w: 150, h: 62 },
  plant: { x: 504, y: 470, w: 96, h: 170 },
  rug: { x: 286, y: 652, w: 470, h: 70 },
  cashChest: { x: 606, y: 448, w: 196, h: 192 },
  safe: { x: 796, y: 416, w: 196, h: 224 },
  door: { x: 1012, y: 84, w: 232, h: 556 },
  lamp: { x: 640, y: 58, w: 54, h: 96 },
  wallBell: { x: 524, y: 150, w: 44, h: 56 },
  ticketRack: { x: 470, y: 214, w: 118, h: 92 },
  tideChart: { x: 612, y: 170, w: 150, h: 118 },
  calendar: { x: 786, y: 150, w: 104, h: 132 },
  coatHook: { x: 916, y: 140, w: 84, h: 190 },
  crates: { x: 824, y: 368, w: 120, h: 48 },
  mopBucket: { x: 120, y: 588, w: 62, h: 52 },
};

// The clue chain, as constants the rules and the staging both read.
// Poster hour 21 + stub minutes :10 -> cash keypad code 2110.
// Routine card gives digits per glyph, scrambled (bell 7, gate 2, lamp 4);
// the cleared logbook page gives the turn order (lamp, bell, gate).
export const CHAIN = {
  posterHour: '21',
  stubMinutes: '10',
  keypadCode: '2110',
  dialGlyphs: ['lamp', 'bell', 'gate'],
  dialSolution: [4, 7, 2],
  routineTimes: ['18:20', '19:00', '19:30'],
  maxWrongTries: 30,
  hintStallSeconds: 60,
};

export const ITEMS = {
  brassKey: { name: 'Brass key', glyph: 'key' },
  stub: { name: 'Ticket stub', glyph: 'stub' },
  page: { name: 'Logbook page', glyph: 'page' },
  card: { name: 'Routine card', glyph: 'card' },
  padlockKey: { name: 'Padlock key', glyph: 'key' },
  ribbon: { name: 'Ink ribbon', glyph: 'ribbon' },
  boltKey: { name: 'Bolt key', glyph: 'key' },
};

// Clickable regions, in Tab order. rects are [x, y, w, h].
export const HOTSPOTS = [
  { id: 'poster', label: 'Timetable poster', rect: [298, 268, 118, 162] },
  { id: 'logbook', label: 'Open logbook', rect: [372, 428, 120, 52] },
  { id: 'deskDrawer', label: 'Desk drawer', rect: [232, 516, 150, 62] },
  { id: 'plant', label: 'Fern in a rust pot', rect: [504, 470, 96, 170] },
  { id: 'rug', label: 'Woven rug', rect: [286, 652, 470, 70] },
  { id: 'cashKeypad', label: 'Cash drawer keypad', rect: [632, 518, 114, 114] },
  { id: 'safeDial', label: 'Safe dial rings', rect: [816, 470, 156, 96] },
  { id: 'safeHandle', label: 'Safe handle', rect: [872, 580, 44, 34] },
  { id: 'lock1', label: 'Lock 1: brass padlock', rect: [1072, 128, 112, 92] },
  { id: 'lock2', label: 'Lock 2: keyed bolt', rect: [1064, 292, 128, 128] },
  { id: 'doorDial', label: 'Lock 3: door dial rings', rect: [1072, 490, 112, 54] },
  { id: 'lock3', label: 'Lock 3: dial bolt pull', rect: [1072, 544, 112, 30] },
  { id: 'door', label: 'Exit door', rect: [1012, 84, 232, 556] },
  { id: 'hint', label: 'Hint', rect: [1124, 62, 144, 48] },
];
