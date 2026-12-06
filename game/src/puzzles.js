// puzzles.js — the rescue's chain of cause and effect. interact() takes
// the game state, the hotspot clicked, the chosen verb and the selected
// pocket item, and returns what Wirya says, what sound plays, and what
// changed. Every wrong move answers with a story reason, never a dead
// end: the chain stool→matches, key→wick, can→oil, mend→light→turn
// cannot be broken, only re-ordered.

import { giveItem, takeItem, swapItem, hasItem } from './state.js';
import { lookAt, radioTalk, useFail } from './dialogue.js';

const W = (text) => ({ who: 'wirya', text });
const done = (lines, extra = {}) => ({ lines, sound: null, goto: null, ending: false, ...extra });

export function describeItem(item) {
  switch (item) {
    case 'stool': return [W('My three-legged stool. Sturdy enough to stand on, light enough to carry.')];
    case 'matches': return [W('A box of matches, dry as tinder. Three left — plenty, if my hands behave.')];
    case 'key': return [W('The little brass key to my desk drawer. It has hung by the pier door for twenty years.')];
    case 'wick': return [W('A new lamp wick, wrapped in oilcloth. Soft, clean, and thirsty for oil.')];
    case 'canEmpty': return [W('The oil can, empty and echoing. The barrel in the store will fix that.')];
    case 'canFull': return [W('The oil can, filled to the brim. Careful now — the stairs are wet.')];
    case 'canLeft': return [W('A little oil left in the can. Just enough to persuade a rusted crank.')];
    default: return [W('Useful, probably.')];
  }
}

export function interact(state, spot, verb, item) {
  const f = state.flags;

  if (spot.goto) return done([], { goto: spot.goto, sound: 'door' });

  // Looking is always safe and often the point.
  if (verb === 'look') {
    if (spot.id === 'photo') f.photoSeen = true;
    return done(lookAt(state, spot.id));
  }
  if (verb === 'talk' && spot.id !== 'radio') {
    return done([W(`Talk to ${spot.name}? The storm has me half mad already. No need to help it along.`)]);
  }

  switch (spot.id) {
    case 'stool':
      f.stoolTaken = true;
      giveItem(state, 'stool');
      return done([W('Come along, old friend. High shelves fear us.')], { sound: 'pickup' });

    case 'can':
      f.canTaken = true;
      giveItem(state, 'canEmpty');
      return done([W('The oil can. Empty, naturally. To the store barrel with you.')], { sound: 'pickup' });

    case 'keyhook':
      f.keyTaken = true;
      giveItem(state, 'key');
      return done([W('The desk key. Twenty years on that hook, and tonight it earns its keep.')], { sound: 'pickup' });

    case 'drawer': {
      if (f.wickTaken) return done(lookAt(state, 'drawer'));
      if (item === 'key') {
        f.drawerOpen = true;
        f.wickTaken = true;
        giveItem(state, 'wick');
        return done([
          W('Click. The drawer slides open — and there it is: the spare wick, wrapped in oilcloth.'),
          W('Into my pocket with you. The lamp has been waiting for you all night.'),
        ], { sound: 'unlock' });
      }
      if (hasItem(state, 'key')) {
        return done([W('Locked fast. The little brass key in my pocket should fit — let me use it on the drawer.')]);
      }
      return done([W('Locked. The spare wick is in there, and the key hangs by the pier door, where it always hangs.')]);
    }

    case 'shelf': {
      if (f.matchesTaken) return done(lookAt(state, 'shelf'));
      if (f.stoolPlaced) {
        f.matchesTaken = true;
        giveItem(state, 'matches');
        return done([
          W('Up I go… steady… Got them! The matches, dry as tinder.'),
          W('Mind the step down, old man. The lamp needs you in one piece.'),
        ], { sound: 'pickup' });
      }
      if (item === 'stool') {
        f.stoolPlaced = true;
        takeItem(state, 'stool');
        return done([W('There. The stool under the shelf, steady as a rock. Now — up, and mind the wobble.')], { sound: 'thunk' });
      }
      if (hasItem(state, 'stool')) {
        return done([W('Too high for my fingertips. The stool in my hands would change that — use it on the shelf.')]);
      }
      return done([W('The matchbox sits a good arm’s length beyond reach. I need something to stand on. My stool, in my room.')]);
    }

    case 'barrel': {
      if (item === 'canEmpty') {
        f.canFilled = true;
        swapItem(state, 'canEmpty', 'canFull');
        return done([W('Glug, glug… filled to the brim with sweet lamp oil. Careful on the stairs now.')], { sound: 'pour' });
      }
      if (item === 'canFull') return done([W('The can is already full. Any more and I would be wearing the oil.')]);
      if (item === 'matches') return done([W('Matches near an oil barrel? No. Absolutely not. The storm is drama enough.')]);
      if (verb === 'take') return done([W('Take the whole barrel? I am a keeper, not a crane.')]);
      return done(lookAt(state, 'barrel'));
    }

    case 'lamp': {
      if (item === 'wick') {
        if (f.wickInstalled) return done([W('The new wick is already fitted, snug as a glove.')]);
        f.wickInstalled = true;
        takeItem(state, 'wick');
        return done([W('Out with the burnt stump, in with the new wick. There — fitted and trimmed. Now she wants oil.')], { sound: 'click' });
      }
      if (item === 'canFull') {
        if (!f.wickInstalled) return done([W('Oil first would only drown a burnt wick. Fit the new wick, then pour.')]);
        if (f.oilPoured) return done([W('The tank is full already. The dregs in the can may still serve the crank.')]);
        f.oilPoured = true;
        swapItem(state, 'canFull', 'canLeft');
        state.selectedItem = null;
        return done([W('Pour slow and steady… There. A full tank, and a little left in the can for whatever rust awaits.')], { sound: 'pour' });
      }
      if (item === 'canLeft') {
        return done([W('Only dregs left in the can — not a lamp’s worth. The lamp drinks from a full can; these dregs are for rust.')]);
      }
      if (item === 'matches') {
        if (!f.wickInstalled) return done([W('Strike a match at a burnt wick? It would only light my disappointment. New wick first.')]);
        if (!f.oilPoured) return done([W('A dry wick burns once and dies. Oil first, then the flame.')]);
        if (f.lampLit) return done([W('She already burns, bright as sunrise. Save the matches.')]);
        f.lampLit = true;
        return done([
          W('Strike… catch… There! She burns!'),
          W('But she does not turn. A still light is only a candle to a ship. The crank, Wirya — free the crank.'),
        ], { sound: 'match' });
      }
      if (item) return done(useFail(itemNameOf(item), 'the great lamp'));
      if (f.lampRotating) return done(lookAt(state, 'lamp'));
      if (f.lampLit) return done([W('She burns — now she must turn. The crank wheel, rusted fast, is the only thing between this light and that ship.')]);
      if (f.oilPoured) return done([W('Wick fitted, oil poured. One match, Wirya. Strike it.')]);
      if (f.wickInstalled) return done([W('Wick fitted. Now pour the oil — the full can, from the store barrel.')]);
      return done([W('Dead as a doornail. She wants a new wick, fresh oil, and a flame — in that order.')]);
    }

    case 'crank': {
      if (item === 'canLeft' || item === 'canFull') {
        if (f.crankOiled) return done([W('The crank already gleams with oil. One good heave is all it wants.')]);
        if (!f.oilPoured) return done([W('The lamp drinks first; the crank can wait for the dregs. Pour the lamp’s oil before oiling rust.')]);
        f.crankOiled = true;
        if (item === 'canFull') swapItem(state, 'canFull', 'canLeft');
        state.selectedItem = null;
        return done([W('A little oil on the rusted teeth… There. Even old iron softens, given a little kindness.')], { sound: 'pour' });
      }
      if (item) return done(useFail(itemNameOf(item), 'the crank wheel'));
      if (!f.lampLit) return done([W('Turn a dark lamp? Pointless. Light her first, then we shall spin her.')]);
      if (!f.crankOiled) return done([W('Heave…! Nothing. Rusted solid. Rust hates oil — and my can still holds a little.')], { sound: 'creak' });
      if (!f.lampRotating) {
        f.lampRotating = true;
        return done([
          W('Heave — and she turns! Round and round, sweeping the reef with light!'),
          W('Now, Sari — see the white water and steer wide of it!'),
        ], { sound: 'crank', ending: f.bellRung });
      }
      return done(lookAt(state, 'crank'));
    }

    case 'bell': {
      if (verb === 'take') return done([W('Take the fog bell? It weighs more than the boat. Ring it, Wirya, ring it.')]);
      const first = !f.bellRung;
      f.bellRung = true;
      const lines = first
        ? [W('DONG… DONG… Let the whole coast hear: deep water this way, rocks that way!')]
        : [W('DONG… DONG… Again, for good measure. The sea respects a loud bell.')];
      if (f.lampRotating) lines.push(W('And there — her horn, answering! She has the channel. She is safe!'));
      return done(lines, { sound: 'bell', ending: f.lampRotating });
    }

    case 'radio': {
      const lines = radioTalk(state);
      if (!f.radioHeard) f.radioHeard = true;
      if (f.lampRotating) f.captainThanked = true;
      return done(lines, { sound: 'radio' });
    }

    case 'photo':
      f.photoSeen = true;
      return done(lookAt(state, 'photo'));

    default:
      if (item) return done(useFail(itemNameOf(item), spot.name));
      if (verb === 'take') return done([W(`Take ${spot.name}? It stays where it is. Some things are load-bearing, like me.`)]);
      return done(lookAt(state, spot.id));
  }
}

function itemNameOf(item) {
  const names = {
    stool: 'wooden stool', matches: 'matches', key: 'brass key',
    wick: 'new wick', canEmpty: 'empty oil can', canFull: 'oil can', canLeft: 'oil can',
  };
  return names[item] ?? 'that';
}
