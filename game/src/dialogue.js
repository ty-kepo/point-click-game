// dialogue.js — every word spoken in the game: Wirya's muttered asides,
// Captain Sari's radio calls, the logbook, and the ending. The captain
// remembers what you have done — the bell, the light, the photograph —
// and her lines change to prove it.

const W = (text) => ({ who: 'wirya', text });
const S = (text) => ({ who: 'sari', text });

export const INTRO = [
  W('The lamp died an hour ago. Burnt wick, empty tank, and a crank rusted solid. A fine night for it.'),
  W('And out there… a ship’s light, coming straight for the reef. Somebody is calling on the radio.'),
];

export function lookAt(state, spotId) {
  const f = state.flags;
  switch (spotId) {
    case 'lamp':
      if (f.lampRotating) return [W('Round and round she goes, sweeping the reef clean. Forty years I have loved that sight.')];
      if (f.lampLit) return [W('She burns — but a still light is only a candle. She must turn to warn them off.')];
      if (f.oilPoured) return [W('Wick fitted, oil poured. All she wants now is a flame.')];
      if (f.wickInstalled) return [W('New wick fitted, snug as a glove. Now she is thirsty: oil next.')];
      return [W('The great lens. Dead as a doornail: wick burnt to a stump, tank dry, crank rusted fast.')];
    case 'crank':
      if (f.lampRotating) return [W('Turning sweetly now. A little oil works wonders on old iron — and old keepers.')];
      if (f.crankOiled) return [W('The crank gleams with fresh oil. One good heave should set her turning.')];
      return [W('The crank wheel that turns the lamp. Rusted solid. It would laugh at my bare hands.')];
    case 'can':
      return [W('My oil can. Empty, of course. Everything is empty tonight except the sea.')];
    case 'window': {
      const near = ['a speck of light', 'a light with a hull under it', 'masts and a funnel, plain as day', 'close enough to count her portholes', 'nearly on the reef'][Math.min(4, stageOf(state))];
      return [W(`Rain like gravel on the glass. Out there: ${near}. She is coming in blind, poor soul.`)];
    }
    case 'logbook':
      return [
        W('The log, in my own hand: “Lamp failed 19:40. Wick burnt. Oil low. Storm rising.”'),
        W('Older page: “Sari passed her captain’s papers today. My girl. Told her the sea would keep her.”'),
        W('“It kept her mother, too.” …Enough. Back to work, old man.'),
      ];
    case 'stool':
      return [W('A three-legged stool, older than me and steadier. Good for reaching high shelves.')];
    case 'drawer':
      if (f.wickTaken) return [W('Empty now, but for string, a stub of pencil, and forty years of small change.')];
      if (f.drawerOpen) return [W('Open. The spare wick is right where I left it, wrapped in oilcloth.')];
      return [W('My desk drawer, locked. The spare wick sleeps in there. The key hangs by the pier door, where it always hangs.')];
    case 'radio':
      return [W('The old radio set. She crackles like frying fish, but she has never once lied to me.')];
    case 'photo':
      if (f.photoSeen) return [W('Sari at sixteen, grinning on the pier. She swore she would captain a ship past my light one day.')];
      return [
        W('Sari, my daughter, sixteen and all elbows, standing where the fog bell hangs.'),
        W('She captains the Arunika now, on this very run. …Lord. That light out there could be hers.'),
      ];
    case 'bed':
      return [W('My narrow bed. Sleep can wait; the sea does not keep office hours.')];
    case 'shelf':
      if (f.matchesTaken) return [W('The high shelf, bare now but for a tin of screws and a jar of pickles from 2019.')];
      if (f.stoolPlaced) return [W('The matches sit on the high shelf — within reach now, thanks to the stool.')];
      return [W('The high shelf. The matchbox sits up there, a good arm’s length beyond my fingertips.')];
    case 'barrel':
      return [W('A barrel of lamp oil, full and sweet-smelling. Enough to light the coast for a month.')];
    case 'rope':
      return [W('Good rope, tarred and coiled. Forty years and I have never once needed it in a hurry. Touch wood.')];
    case 'lantern':
      return [W('My storm lantern. It lights my hands; it cannot light a reef. For that we need the great lamp.')];
    case 'bell':
      if (f.bellRung) return [W('The fog bell, still humming from my ringing. Its voice carries farther than mine ever did.')];
      return [W('The fog bell. When the light cannot speak, the bell shouts. Ships steer by its voice in the murk.')];
    case 'keyhook':
      return [W('The little brass key to my desk drawer, hanging by the pier door where it belongs.')];
    case 'boat':
      return [W('My little boat, hauled up and tied fast. No boat rows out in this sea tonight — the lamp must do the rescuing.')];
    case 'anchor':
      return [W('A rusty anchor from some forgotten wreck. A reminder, the reef keeps what it catches.')];
    default:
      return [W('Nothing to see but storm and patience.')];
  }
}

function stageOf(state) {
  const f = state.flags;
  let n = 0;
  if (f.matchesTaken) n += 1;
  if (f.wickTaken) n += 1;
  if (f.canFilled) n += 1;
  if (f.lampLit) n += 1;
  return n;
}

// Captain Sari, over the radio. She tracks the bell and the lamp, and
// once she knows whose light she is steering by, the talk turns personal.
export function radioTalk(state) {
  const f = state.flags;
  if (!f.radioHeard) {
    return [
      S('— lighthouse, lighthouse, this is the Arunika. Our compass is drowned and the reef is somewhere ahead. Do you copy?'),
      W('Arunika, this is Wirya at Tanjung Jati. I copy you. Hold your course slow and steady.'),
      S('Wirya? …Father? Is that really you on that rock?'),
      W('It is me, Sari. And my lamp is dark — but not for long. Keep her slow. I am going to mend the light.'),
      S('Then I will steer by your voice until I can steer by your light. Hurry, Father.'),
    ];
  }
  if (f.lampRotating && !f.captainThanked) {
    const lines = [
      S('There it is — the light, turning! I can see the reef white under it. Coming about, Father!'),
    ];
    if (f.bellRung) lines.push(S('And your bell — I heard it through the rain. You always did ring it like the world was ending.'));
    lines.push(
      W('Steer wide of the white water, Sari. The deep channel runs past the bell.'),
      S('Past the bell, wide of the reef… We are clear! We are clear, Father. The whole ship is cheering your light.'),
      W('Then put the kettle on when you dock, Captain. Your old keeper will be expecting tea.'),
    );
    return lines;
  }
  if (f.lampLit && !f.lampRotating) {
    return [
      S('I see a light, Father — steady, not turning. Is that you?'),
      W('It is me. The lamp burns but the crank is rusted fast. A still light is not enough, I know. Give me a moment more.'),
      S('A moment is what we have. The reef is close enough to hear.'),
    ];
  }
  if (f.bellRung) {
    return [
      S('Father — I hear a bell through the storm. Your fog bell?'),
      W('Mine, Sari. Steer by it: keep the bell on your left hand and the deep water under you.'),
      S('Bell on the left… noted. Now give me the light to go with it.'),
    ];
  }
  return [
    S('Arunika standing by, Father. The rain is winning up here. How goes the lamp?'),
    W('Wick, oil, and a flame, Sari — I am gathering all three. Hold her slow.'),
    S('Slow as she goes. We are counting on that light.'),
  ];
}

export function useFail(itemName, spotName) {
  return [W(`The ${itemName} on ${spotName}? No. Even a storm cannot make that sensible.`)];
}

export const ENDING = {
  perfect: [
    W('There she goes, wide of the reef, her horn answering my bell like an old friend.'),
    W('Dawn is coming up grey and gold. Sari will dock by breakfast, and there will be tea, and stories.'),
    W('Forty years I have kept this light. Tonight, it kept my girl.'),
  ],
  plain: [
    W('There she goes, wide of the reef, safe in the deep channel.'),
    W('Dawn is coming up grey and gold. Sari will dock by breakfast, and there will be tea, and stories.'),
    W('Forty years I have kept this light. Tonight, it kept my girl.'),
  ],
};
