// rooms.js — the four rooms of the lighthouse and every clickable hotspot
// in them: where it sits on the 1280×720 canvas, what it is called, its
// natural verb, and where Wirya stands to use it. The painting code draws
// the same shapes these rectangles describe.

export const ROOMS = {
  lamp:   { name: 'Lamp room',     tab: '1 · Lamp room' },
  keeper: { name: 'Keeper’s room', tab: '2 · Keeper’s room' },
  store:  { name: 'Oil store',     tab: '3 · Oil store' },
  pier:   { name: 'The pier',      tab: '4 · Pier' },
};

export const ROOM_ORDER = ['lamp', 'keeper', 'store', 'pier'];

// floorY is where Wirya's boots rest in each room; walkBand keeps him on
// the painted floorboards instead of wandering up the walls.
export const FLOOR_Y = 628;
export const WALK_MIN_X = 70;
export const WALK_MAX_X = 1210;

const H = (id, room, x, y, w, h, name, verb, standX, extra = {}) =>
  ({ id, room, x, y, w, h, name, verb, standX, ...extra });

export const HOTSPOTS = [
  // ---- Lamp room -------------------------------------------------------
  H('lamp', 'lamp', 585, 130, 290, 330, 'the great lamp', 'use', 640),
  H('crank', 'lamp', 900, 350, 170, 190, 'the crank wheel', 'use', 925),
  H('can', 'lamp', 295, 505, 95, 95, 'the oil can', 'take', 335,
    { visible: (s) => !s.flags.canTaken }),
  H('window', 'lamp', 70, 105, 320, 280, 'the storm window', 'look', 225),
  H('logbook', 'lamp', 165, 425, 140, 80, 'the keeper’s log', 'look', 235),
  H('lamp-to-keeper', 'lamp', 1115, 285, 130, 320, 'the stairs down', 'use', 1150,
    { goto: 'keeper', gotoLabel: 'Go down to your room' }),

  // ---- Keeper’s room ---------------------------------------------------
  H('stool', 'keeper', 245, 470, 120, 105, 'the wooden stool', 'take', 305,
    { visible: (s) => !s.flags.stoolTaken }),
  H('drawer', 'keeper', 810, 415, 215, 120, 'the desk drawer', 'use', 885),
  H('radio', 'keeper', 845, 285, 185, 115, 'the radio set', 'talk', 905),
  H('photo', 'keeper', 515, 185, 140, 175, 'the framed photograph', 'look', 580),
  H('bed', 'keeper', 55, 395, 270, 160, 'your narrow bed', 'look', 205),
  H('keeper-to-lamp', 'keeper', 1115, 285, 130, 320, 'the stairs up', 'use', 1150,
    { goto: 'lamp', gotoLabel: 'Climb to the lamp room' }),
  H('keeper-to-store', 'keeper', 30, 300, 105, 280, 'the cellar door', 'use', 110,
    { goto: 'store', gotoLabel: 'Go down to the oil store' }),

  // ---- Oil store -------------------------------------------------------
  H('shelf', 'store', 690, 95, 360, 130, 'the high shelf', 'use', 845),
  H('barrel', 'store', 195, 370, 180, 205, 'the oil barrel', 'use', 305),
  H('rope', 'store', 465, 460, 145, 95, 'a coil of rope', 'look', 540),
  H('lantern', 'store', 545, 140, 85, 130, 'the storm lantern', 'look', 585),
  H('store-to-keeper', 'store', 1115, 285, 130, 320, 'the stairs up', 'use', 1150,
    { goto: 'keeper', gotoLabel: 'Go up to your room' }),
  H('store-to-pier', 'store', 30, 300, 105, 280, 'the outside door', 'use', 110,
    { goto: 'pier', gotoLabel: 'Step out to the pier' }),

  // ---- The pier --------------------------------------------------------
  H('bell', 'pier', 815, 240, 175, 245, 'the fog bell', 'use', 885),
  H('keyhook', 'pier', 170, 285, 100, 135, 'the brass key on its hook', 'take', 235,
    { visible: (s) => !s.flags.keyTaken }),
  H('boat', 'pier', 365, 425, 320, 140, 'your little boat', 'look', 525),
  H('anchor', 'pier', 1015, 470, 130, 100, 'a rusty anchor', 'look', 1065),
  H('pier-to-store', 'pier', 30, 300, 105, 280, 'the store door', 'use', 110,
    { goto: 'store', gotoLabel: 'Go into the oil store' }),
  H('pier-to-keeper', 'pier', 1115, 285, 130, 320, 'the lighthouse door', 'use', 1150,
    { goto: 'keeper', gotoLabel: 'Go into the lighthouse' }),
];

export function hotspotsInRoom(state) {
  return HOTSPOTS.filter(
    (spot) => spot.room === state.room && (!spot.visible || spot.visible(state)),
  );
}

export function hotspotById(id) {
  return HOTSPOTS.find((spot) => spot.id === id) ?? null;
}

export function hotspotAt(state, x, y) {
  // The smallest hotspot containing the point wins, so a stool standing
  // in front of the bed stays clickable where they overlap.
  let best = null;
  for (const spot of hotspotsInRoom(state)) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      if (!best || spot.w * spot.h < best.w * best.h) best = spot;
    }
  }
  return best;
}
