// main.js — boot and the conductor: the render loop, click-to-walk
// interaction, dialogue flow, the ending, and the play-test hooks the
// maker's headless test drives. Rules live in puzzles.js; this file
// only routes intentions to them.

import { newGame, currentObjective, ITEMS, formatClock, elapsedSeconds } from './state.js';
import { ROOM_ORDER, hotspotsInRoom, hotspotAt, hotspotById } from './rooms.js';
import { interact, describeItem } from './puzzles.js';
import { INTRO, ENDING } from './dialogue.js';
import { paintScene, paintHotspots } from './paint.js';
import { makeKeeper, walkTo, updateKeeper, paintKeeper } from './keeper.js';
import { makeHud } from './hud.js';
import { makeSound } from './sound.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');

let state = newGame();
let keeper = makeKeeper(state.keeperX);
const sound = makeSound();
let hoverId = null;
let tabId = null;
let hintLevel = 0;
let hintObjectiveId = null;
let started = false;
let endingStarted = false;
let lastThunderAt = -10;

const hud = makeHud({
  onVerb(verb) {
    state.verb = state.verb === verb ? null : verb;
    sound.play('click');
    hud.render(state, Date.now());
  },
  onItem(item) {
    if (state.selectedItem === item) {
      hud.showDialogue(describeItem(item));
    } else {
      state.selectedItem = item;
      state.verb = null;
      sound.play('click');
    }
    hud.render(state, Date.now());
  },
  onRoom(roomId) {
    if (!started || roomId === state.room) return;
    gotoRoom(roomId);
  },
  onHint() {
    showHint(false);
  },
  onHintMore() {
    showHint(true);
  },
  onHintClose() {
    hud.hideHint();
  },
  onSound() {
    hud.setSoundLabel(sound.toggleMute());
  },
  onHelp() {
    document.getElementById('title-screen').style.display = 'flex';
  },
});

function showHint(more) {
  const objective = currentObjective(state);
  if (objective.id !== hintObjectiveId) {
    hintObjectiveId = objective.id;
    hintLevel = 0;
  } else if (more) {
    hintLevel = Math.min(objective.hints.length - 1, hintLevel + 1);
  }
  hud.showHint(objective.hints[hintLevel], hintLevel < objective.hints.length - 1);
  sound.play('click');
}

function verbLabel(spot) {
  if (spot.goto) return spot.gotoLabel;
  if (state.selectedItem) return `Use ${ITEMS[state.selectedItem].name} on ${spot.name}`;
  const verb = state.verb ?? spot.verb;
  const verbs = { look: 'Look at', take: 'Take', use: 'Use', talk: 'Talk to' };
  return `${verbs[verb]} ${spot.name}`;
}

function gotoRoom(roomId) {
  const from = state.room;
  state.room = roomId;
  state.selectedItem = state.selectedItem; // pockets travel with him
  const entry = hotspotsInRoom(state).find((spot) => spot.goto === from);
  keeper.x = entry ? entry.standX : 640;
  keeper.targetX = keeper.x;
  keeper.walking = false;
  keeper.onStool = false;
  keeper.facing = keeper.x < 640 ? 1 : -1;
  tabId = null;
  sound.play('door');
  hud.render(state, Date.now());
}

function doInteract(spot, forcedVerb = null) {
  const verb = forcedVerb ?? (state.selectedItem ? 'use' : (state.verb ?? spot.verb));
  const item = verb === 'look' ? null : state.selectedItem;
  const wasOnShelf = spot.id === 'shelf' && state.flags.stoolPlaced && !state.flags.matchesTaken;
  const result = interact(state, spot, verb, item);
  if (result.sound) sound.play(result.sound);
  if (wasOnShelf && state.flags.matchesTaken) keeper.onStool = true;

  const afterDialogue = () => {
    keeper.onStool = false;
    hud.render(state, Date.now());
    if (result.ending) startEnding(true);
    else if (spot.id === 'radio' && state.flags.lampRotating && !state.flags.shipSafe) startEnding(state.flags.bellRung);
  };

  if (result.goto) {
    gotoRoom(result.goto);
    return;
  }
  if (result.lines.length > 0) hud.showDialogue(result.lines, afterDialogue);
  else afterDialogue();
  hud.render(state, Date.now());
}

function startEnding(perfect) {
  if (endingStarted) return;
  endingStarted = true;
  state.flags.shipSafe = true;
  state.finishedAt = Date.now();
  state.room = 'pier';
  keeper.x = 885;
  keeper.targetX = 885;
  keeper.walking = false;
  keeper.facing = 1;
  sound.play('win');
  hud.render(state, Date.now());
  hud.showDialogue(perfect ? ENDING.perfect : ENDING.plain, () => {
    const seconds = elapsedSeconds(state, Date.now());
    document.getElementById('end-text').textContent =
      'The Arunika passed the reef in the first grey light, her horn sounding once more for the old keeper who lit her way.';
    document.getElementById('end-stats').innerHTML =
      `Time on watch: <b>${formatClock(seconds)}</b><br>` +
      `Fog bell rung: <b>${state.flags.bellRung ? 'yes — she steered by its voice' : 'no'}</b><br>` +
      `Ending: <b>${perfect ? 'Perfect — light and bell together' : 'Safe passage'}</b>`;
    document.getElementById('end-screen').classList.remove('hidden');
  });
}

function startGame() {
  if (started) return;
  started = true;
  state.startedAt = Date.now();
  document.getElementById('title-screen').style.display = 'none';
  sound.play('click');
  hud.showDialogue(INTRO);
  hud.render(state, Date.now());
}

function resetGame() {
  state = newGame();
  keeper = makeKeeper(state.keeperX);
  endingStarted = false;
  started = false;
  document.getElementById('end-screen').classList.add('hidden');
  hud.hideHint();
  startGame();
}

document.getElementById('start-button').addEventListener('click', startGame);
document.getElementById('restart-button').addEventListener('click', resetGame);

attachInput(canvas, {
  onHover(x, y, px, py) {
    if (!started) return;
    const spot = x >= 0 ? hotspotAt(state, x, y) : null;
    hoverId = spot ? spot.id : null;
    canvas.style.cursor = spot ? 'pointer' : 'default';
    hud.setCursorLabel(spot ? verbLabel(spot) : null, px, py);
  },
  onClick(x, y, hurry) {
    if (!started) return;
    if (hud.dialogueActive()) {
      hud.advanceDialogue();
      return;
    }
    const spot = hotspotAt(state, x, y);
    if (spot) {
      walkTo(keeper, spot.standX, () => doInteract(spot), hurry);
    } else {
      walkTo(keeper, x, null, hurry);
    }
  },
  onRightClick(x, y) {
    if (!started || hud.dialogueActive()) return;
    const spot = hotspotAt(state, x, y);
    if (spot) walkTo(keeper, spot.standX, () => doInteract(spot, 'look'), true);
  },
  onKey(action) {
    if (!started) {
      if (action === 'enter') startGame();
      return;
    }
    if (hud.dialogueActive() && (action === 'enter' || action === 'escape')) {
      hud.advanceDialogue();
      return;
    }
    if (action === 'left') walkTo(keeper, keeper.x - 110, null, true);
    else if (action === 'right') walkTo(keeper, keeper.x + 110, null, true);
    else if (action === 'tab' || action === 'tab-back') {
      const spots = hotspotsInRoom(state);
      const at = spots.findIndex((spot) => spot.id === tabId);
      const next = action === 'tab'
        ? spots[(at + 1) % spots.length]
        : spots[(at - 1 + spots.length) % spots.length];
      tabId = next.id;
      hud.setCursorLabel(verbLabel(next), next.x + next.w / 2, next.y - 8);
    } else if (action === 'enter' && tabId) {
      const spot = hotspotById(tabId);
      if (spot) walkTo(keeper, spot.standX, () => doInteract(spot), true);
    } else if (action.startsWith('room-')) {
      gotoRoom(ROOM_ORDER[Number(action.slice(5)) - 1]);
    } else if (action === 'hint') showHint(false);
    else if (action === 'mute') hud.setSoundLabel(sound.toggleMute());
    else if (action === 'escape') {
      state.selectedItem = null;
      state.verb = null;
      hud.hideHint();
      hud.render(state, Date.now());
    } else if (action.startsWith('verb-')) {
      const verb = action.slice(5);
      state.verb = state.verb === verb ? null : verb;
      hud.render(state, Date.now());
    }
  },
});

// Screenshot presets (?shot=cover|kamar|gudang|end) jump straight into a
// real moment of the rescue, title screen skipped.
const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) {
  started = true;
  document.getElementById('title-screen').style.display = 'none';
  const lines = applyShot(state, keeper, shotName);
  if (lines.length > 0) hud.showDialogue(lines);
  hud.render(state, Date.now());
}

let lastFrame = performance.now();
let lastHudAt = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = now / 1000;
  updateKeeper(keeper, dt);
  paintScene(ctx, t, state);
  if (started) paintHotspots(ctx, t, state, hoverId, tabId);
  paintKeeper(ctx, keeper, t);
  if (started && !state.flags.shipSafe && t - lastThunderAt > 9 && Math.sin(t * 0.7) > 0.995) {
    lastThunderAt = t;
    sound.play('thunder');
  }
  if (now - lastHudAt > 250) {
    lastHudAt = now;
    hud.render(state, Date.now());
  }
  requestAnimationFrame(frame);
}
hud.render(state, Date.now());
requestAnimationFrame(frame);

// Play-test hooks: the maker's headless test clicks real hotspots by
// their canvas centres and reads the same state the HUD renders.
window.__lighthouse = {
  get state() { return state; },
  get keeper() { return keeper; },
  start: startGame,
  spotCenter(id) {
    const spot = hotspotById(id);
    return spot ? { x: spot.x + spot.w / 2, y: spot.y + spot.h / 2 } : null;
  },
  hotspots: () => hotspotsInRoom(state).map((spot) => spot.id),
  dialogueActive: () => hud.dialogueActive(),
  advanceDialogue: () => hud.advanceDialogue(),
  selectItem(item) {
    state.selectedItem = item;
    hud.render(state, Date.now());
  },
  gotoRoom,
};
