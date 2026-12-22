// Night Ferry Ticket Office — palette, room geometry and the clue-chain constants.
// One job: every number the other modules agree on lives here.

export const VIEW = { width: 1280, height: 800 };

// v2 palette: the unease register the top of this field uses — deep teal
// night boards, dark stained wood, warm amber lamplight, brass and oxblood
// accents. Paper stays the brightest surface so clues read first.
export const PALETTE = {
  wallTop: '#1D3338',
  wallBottom: '#12242A',
  wallShade: '#0C1A20',
  wainscot: '#2A1E14',
  floor: '#3B2A1B',
  plank: '#241708',
  shadow: 'rgba(4,10,12,0.45)',
  glass: '#16303C',
  sea: '#0E2A34',
  seaDeep: '#081C26',
  ferryHull: '#060E14',
  ferryLit: '#FFC35C',
  door: '#1E3A3C',
  doorDark: '#102426',
  brass: '#D9A94E',
  brassDark: '#9A742F',
  rust: '#A5472F',
  rustDark: '#7E3520',
  paper: '#F2E7CE',
  paperShade: '#C9B68E',
  ink: '#2E2A20',
  timerAmber: '#F0A832',
  fern: '#2F5B3C',
  fernDark: '#1E4028',
  iron: '#1C2126',
  ironDark: '#0E1114',
  steel: '#39505A',
  steelDark: '#22333B',
  wood: '#4A331E',
  woodDark: '#2E1E10',
  woodLight: '#6B4A28',
  dawn: '#F7DFA8',
  dawnSky: '#F2C98A',
  glow: '#FFC478',
  cream: '#EFE3C4',
  muted: '#9DB3AC',
};

// Room geometry (canvas pixels, straight-on elevation). Floor band starts at
// y=640; the inventory strip is the bottom 64px.
export const ROOM = {
  hudHeight: 58,
  floorTop: 640,
  inventoryTop: 736,
  window: { x: 44, y: 92, w: 392, h: 352 },
  poster: { x: 268, y: 276, w: 146, h: 152 },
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
  coatHook: { x: 916, y: 206, w: 84, h: 170 },
  crates: { x: 862, y: 362, w: 120, h: 54 },
  clock: { x: 956, y: 128, r: 47 },
  painting: { x: 452, y: 80, w: 150, h: 66 },
  bookshelf: { x: 14, y: 470, w: 158, h: 170 },
  noticeBoard: { x: 452, y: 316, w: 132, h: 104 },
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
  // Lock 3 wears different glyphs from the safe (ember/ash/tide, engraved
  // on the brass plate inside the safe) so the two dials never read as
  // one mechanism with two codes; the digits are the same 4-7-2.
  doorGlyphs: ['ember', 'ash', 'tide'],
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
  { id: 'poster', label: 'Timetable poster', rect: [268, 276, 146, 152] },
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
  { id: 'hint', label: 'Hint', rect: [1120, 676, 144, 48] },
];
