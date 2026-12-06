// shots.js — screenshot presets. ?shot=cover|kamar|gudang|end puts the
// game into a real mid-rescue moment (same code paths a player reaches),
// so the maker's screenshots show the game itself: a painted scene, the
// keeper, usable hotspots, a spoken line, and pockets with two objects.

export function applyShot(state, keeper, name) {
  const f = state.flags;
  state.startedAt = Date.now() - 204000; // a believable 03:24 on the clock
  f.radioHeard = true;

  if (name === 'cover') {
    state.room = 'lamp';
    f.stoolTaken = true; f.stoolPlaced = true; f.matchesTaken = true;
    f.keyTaken = true; f.drawerOpen = true; f.wickTaken = true;
    f.canTaken = true; f.canFilled = true;
    f.wickInstalled = true; f.oilPoured = true; f.lampLit = true;
    f.crankOiled = true; f.lampRotating = true;
    state.inventory = ['matches', 'canLeft'];
    keeper.x = 640; keeper.targetX = 640; keeper.facing = 1;
    return [{ who: 'wirya', text: 'She turns! Round and round, sweeping the reef with light. Steer wide, Sari — wide of the white water!' }];
  }

  if (name === 'kamar') {
    state.room = 'keeper';
    f.radioHeard = false;
    f.stoolTaken = true; f.keyTaken = true; f.photoSeen = true;
    state.inventory = ['key', 'stool'];
    keeper.x = 905; keeper.targetX = 905; keeper.facing = 1;
    return [{ who: 'sari', text: '— lighthouse, lighthouse, this is the Arunika. Our compass is drowned and the reef is somewhere ahead. Do you copy?' }];
  }

  if (name === 'gudang') {
    state.room = 'store';
    f.stoolTaken = true; f.stoolPlaced = true; f.keyTaken = true;
    state.inventory = ['key', 'canEmpty'];
    f.canTaken = true;
    keeper.x = 845; keeper.targetX = 845; keeper.facing = 1; keeper.onStool = true;
    return [{ who: 'wirya', text: 'Up I go… steady, old man. The matches are right there — a fingertip away.' }];
  }

  if (name === 'end') {
    state.room = 'pier';
    f.stoolTaken = true; f.stoolPlaced = true; f.matchesTaken = true;
    f.keyTaken = true; f.drawerOpen = true; f.wickTaken = true;
    f.canTaken = true; f.canFilled = true;
    f.wickInstalled = true; f.oilPoured = true; f.lampLit = true;
    f.crankOiled = true; f.lampRotating = true;
    f.bellRung = true; f.captainThanked = true; f.shipSafe = true;
    state.inventory = ['matches', 'key'];
    state.finishedAt = state.startedAt + 312000;
    keeper.x = 885; keeper.targetX = 885; keeper.facing = 1;
    return [{ who: 'wirya', text: 'There she goes, wide of the reef, her horn answering my bell like an old friend. Dawn, and my girl is safe.' }];
  }

  return [];
}
