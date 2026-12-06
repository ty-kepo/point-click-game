// state.js — the whole game state: inventory, puzzle flags, objectives and
// the tiered hints that keep a stuck player moving. Pure data and rules,
// no drawing and no DOM, so the play-test can drive it directly.

export const ITEMS = {
  stool:    { name: 'wooden stool',      icon: '🪑' },
  matches:  { name: 'box of matches',    icon: '🔥' },
  key:      { name: 'small brass key',   icon: '🗝️' },
  wick:     { name: 'new lamp wick',     icon: '🧵' },
  canEmpty: { name: 'empty oil can',     icon: '🛢️' },
  canFull:  { name: 'oil can (full)',    icon: '🛢️' },
  canLeft:  { name: 'oil can (a little left)', icon: '🛢️' },
};

export function newGame() {
  return {
    room: 'lamp',
    keeperX: 430,
    facing: 1,
    inventory: [],
    selectedItem: null,
    verb: null,               // null = each hotspot's natural verb
    startedAt: null,
    finishedAt: null,
    flags: {
      stoolTaken: false,
      stoolPlaced: false,
      matchesTaken: false,
      keyTaken: false,
      drawerOpen: false,
      wickTaken: false,
      canTaken: false,
      canFilled: false,
      wickInstalled: false,
      oilPoured: false,
      lampLit: false,
      crankOiled: false,
      lampRotating: false,
      bellRung: false,
      radioHeard: false,
      photoSeen: false,
      captainThanked: false,
      shipSafe: false,
    },
  };
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

export function giveItem(state, item) {
  if (!hasItem(state, item)) state.inventory.push(item);
}

export function takeItem(state, item) {
  state.inventory = state.inventory.filter((held) => held !== item);
  if (state.selectedItem === item) state.selectedItem = null;
}

export function swapItem(state, from, to) {
  const at = state.inventory.indexOf(from);
  if (at >= 0) state.inventory[at] = to;
  else giveItem(state, to);
  if (state.selectedItem === from) state.selectedItem = to;
}

// How many of the rescue's milestones are done. The ship creeps one step
// closer to the rocks per milestone, never by the clock, so nobody can
// lose to a timer.
export function shipStage(state) {
  const f = state.flags;
  let stage = 0;
  if (f.matchesTaken) stage += 1;
  if (f.wickTaken) stage += 1;
  if (f.canFilled) stage += 1;
  if (f.lampLit) stage += 1;
  if (f.lampRotating) stage += 1;
  return stage; // 0..5, and 5 means she has turned away safe
}

// The ordered rescue plan. currentObjective returns the first step whose
// done() is false, with three hints from a nudge to the exact clicks.
const PLAN = [
  {
    id: 'hear-radio',
    text: 'Check the radio in your room — who is out there?',
    done: (s) => s.flags.radioHeard,
    hints: [
      'Someone is trying to reach you. Your radio sits on the desk in the keeper’s room.',
      'Go to the keeper’s room (tab 2, or the door) and click the radio on the desk.',
      'Click the “Keeper’s room” tab, then click the glowing radio. Captain Sari will tell you what she needs.',
    ],
  },
  {
    id: 'get-matches',
    text: 'Find a way to light the lamp: matches live in the oil store.',
    done: (s) => s.flags.matchesTaken,
    hints: [
      'The matches are on a high shelf in the oil store. You are not tall enough — but something in your room is.',
      'Take the wooden stool from your room, carry it to the oil store, and use it on the high shelf.',
      'Keeper’s room: click the stool to take it. Oil store: click the stool in your pockets, then click the high shelf, then click the shelf again for the matches.',
    ],
  },
  {
    id: 'get-wick',
    text: 'The lamp’s wick is burnt out. A spare is locked away somewhere.',
    done: (s) => s.flags.wickTaken,
    hints: [
      'You keep a spare wick in your desk drawer. The drawer is locked — where does its key hang?',
      'The small brass key hangs on a hook by the pier door. Take it and unlock the desk drawer in your room.',
      'Pier: click the key on the hook. Keeper’s room: click the key in your pockets, then click the desk drawer. The wick goes into your pockets.',
    ],
  },
  {
    id: 'fill-can',
    text: 'The lamp needs oil. Fill the can from the store barrel.',
    done: (s) => s.flags.canFilled,
    hints: [
      'An empty oil can stands in the lamp room, and a full barrel waits in the oil store.',
      'Take the empty can in the lamp room, then use it on the big barrel in the oil store.',
      'Lamp room: click the oil can to take it. Oil store: click the can in your pockets, then click the barrel.',
    ],
  },
  {
    id: 'mend-lamp',
    text: 'Mend the lamp: new wick, fresh oil, then a flame.',
    done: (s) => s.flags.lampLit,
    hints: [
      'The great lamp wants three things, in order: the new wick fitted, oil poured in, and a match struck.',
      'In the lamp room, use the wick on the lamp, then the full oil can, then the matches.',
      'Lamp room: click the wick in your pockets, click the lamp. Then the oil can on the lamp. Then the matches on the lamp.',
    ],
  },
  {
    id: 'turn-lamp',
    text: 'The lamp burns but will not turn. Free the crank.',
    done: (s) => s.flags.lampRotating,
    hints: [
      'A still light warns nobody. The crank is rusted stiff — rust hates oil, and your can still holds a little.',
      'Use the oil can on the crank to free it, then turn the crank.',
      'Lamp room: click the oil can in your pockets, click the crank wheel. Then click the crank again to set the light turning.',
    ],
  },
  {
    id: 'guide-ship',
    text: 'She is turning! Sound the fog bell so she knows the way.',
    done: (s) => s.flags.shipSafe,
    hints: [
      'The turning light shows her the rocks. The fog bell on the pier tells her where safe water lies.',
      'Go to the pier and ring the fog bell.',
      'Click the “Pier” tab, then click the big fog bell. Listen for her horn answering.',
    ],
  },
];

export function currentObjective(state) {
  for (const step of PLAN) {
    if (!step.done(state)) return step;
  }
  return {
    id: 'done',
    text: 'The Arunika is safe. The night watch is over.',
    hints: ['Put the kettle on, Wirya. You have earned it.'],
  };
}

export function elapsedSeconds(state, now) {
  if (!state.startedAt) return 0;
  const end = state.finishedAt ?? now;
  return Math.max(0, Math.floor((end - state.startedAt) / 1000));
}

export function formatClock(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
