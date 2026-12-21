# The Night Ferry Ticket Office — Note in the Logbook's Smudge

[![make.fun bounty](https://make.fun/badge/bounty/best-escape-room-game-20261221-1600)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/rank/WuYuanJie-211/night-ferry-ticket-office)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/reward/WuYuanJie-211/night-ferry-ticket-office)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

The last boat leaves at 21:—. You are locked in the night ferry ticket office
at dawn, behind a door bolted three ways: a brass padlock, a keypad bolt and
a dial bolt. Everything you need is in the room, and every part of the room
answers another part.

## How to play

Search the room. Pickups fly to the inventory strip; click an item to hold
it ready, then click where it belongs — or just click the thing itself and
the game will use the obvious tool. Wrong combinations answer with a
specific refusal, never silence.

The chain, in spirit: something glints under the fern; a drawer holds a
ticket stub torn at ":10", a logbook page and a routine card; the poster
kept the hour the stub lost; an ink ribbon can lift a smudge when pressed,
not typed; and the evening routine — lamp, bell, gate — sets the safe's
three rings. The door keypad asks for the same four digits as the cash
drawer. Thirty wrong keypad tries lock the cash drawer for the shift.

A hint button appears only after 60 seconds without progress, and hints are
counted on the settlement screen along with your escape time and wrong
tries.

## Controls

- Mouse: click hotspots, inventory items, keypad keys and dial rings.
- Keyboard: Tab cycles hotspots (visible focus ring), Enter activates,
  number row types on an open keypad, arrow keys cycle dial rings,
  H asks for a hint, Esc steps back from a keypad, R restarts after escape.

## Running it

Serve `game/` with any static file server and open `index.html`:

```
python3 -m http.server 8080 --directory game
```

`node main.ts` (with `MAKEFUN_OUTPUT_DIR` set locally) mirrors `game/` and
`screenshots/` to the output directory and writes `dossier.json` for the
make.fun bounty.

## Source layout

- `game/src/config.js` — palette, room geometry, clue-chain constants
- `game/src/state.js` — game state and every chain rule (no DOM)
- `game/src/room.js` — drawing the room and its props
- `game/src/hud.js` — timer, objective, lock pips, inventory, settlement
- `game/src/input.js` — mouse and keyboard, Tab focus
- `game/src/keypad.js` — keypad and dial hit geometry
- `game/src/sound.js` — WebAudio clicks, clunks and chimes
- `game/src/shots.js` — screenshot staging through real game actions
- `game/src/main.js` — boot and render loop

MIT licensed. Built for the make.fun bounty
[best-escape-room-game-20261221-1600](https://make.fun/bounty/best-escape-room-game-20261221-1600).
