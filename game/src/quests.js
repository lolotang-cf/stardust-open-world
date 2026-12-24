// The quest chain that carries the traveller across the whole vale:
// village -> meadow -> lighthouse -> Frostpeak -> village -> Moonshrine.
// Each quest names its objective, where the marker sits, and the dialogue
// that opens or closes it. The world advances the chain; the HUD narrates it.
import { LANDMARKS, MEADOW_SHARDS, FROST_SHARDS } from './landmarks.js';

export const QUESTS = [
  {
    id: 'elder',
    title: 'A Sky Gone Dim',
    objective: 'Speak with Elder Mira in Emberwick',
    kind: 'talk',
    npc: 'elder',
    marker: { x: 1836, y: 1246 },
    symbol: '!',
    dialogue: [
      ['Elder Mira', 'Traveller, look up. The stars fell in the night, and the vale went dim.'],
      ['Elder Mira', 'Stardust lies scattered in Sunmeadow, west of the village. Gather five shards for me.'],
      ['You', 'Five shards from Sunmeadow. I am on my way, Elder.'],
    ],
  },
  {
    id: 'meadow-shards',
    title: 'Fallen Stardust',
    objective: 'Gather stardust shards in Sunmeadow',
    kind: 'collect',
    shards: MEADOW_SHARDS,
    needed: 5,
    marker: { x: LANDMARKS.meadow.x, y: LANDMARKS.meadow.y },
    symbol: '★',
    dialogue: [
      ['You', 'That is five shards, warm as embers. Bram at the lighthouse will know what to do.'],
    ],
  },
  {
    id: 'lighthouse',
    title: 'Relight Gullwatch',
    objective: 'Bring the stardust to Bram at Gullwatch Lighthouse',
    kind: 'talk',
    npc: 'keeper',
    marker: { x: 672, y: 648 },
    symbol: '?',
    dialogue: [
      ['Bram the Keeper', 'Stardust! Then the old beacon can burn again. Stand back, traveller.'],
      ['Bram the Keeper', 'There! Gullwatch shines. But the sky needs its heart, and hearts freeze high.'],
      ['Bram the Keeper', 'Old Fenwick camps below Frostpeak. Frost shards glimmer on that mountain.'],
    ],
  },
  {
    id: 'frost-shards',
    title: 'Shards of Frostpeak',
    objective: 'Gather frost shards on Frostpeak',
    kind: 'collect',
    shards: FROST_SHARDS,
    needed: 5,
    marker: { x: LANDMARKS.camp.x, y: LANDMARKS.camp.y },
    symbol: '★',
    dialogue: [
      ['Old Fenwick', 'Five frost shards, and not a toe lost. Mira will forge them into the Star Heart.'],
      ['You', 'Back to Emberwick, then. Thank you, Fenwick.'],
    ],
  },
  {
    id: 'forge',
    title: 'The Star Heart',
    objective: 'Return to Elder Mira in Emberwick',
    kind: 'talk',
    npc: 'elder',
    marker: { x: 1836, y: 1246 },
    symbol: '?',
    dialogue: [
      ['Elder Mira', 'Meadow warmth and mountain frost, folded together... Behold, the Star Heart.'],
      ['Elder Mira', 'Carry it north through the pinewood to the Moonshrine, and set it in the altar.'],
      ['You', 'North to the Moonshrine. The sky will shine tonight.'],
    ],
  },
  {
    id: 'shrine',
    title: 'Set the Sky Alight',
    objective: 'Place the Star Heart at the Moonshrine',
    kind: 'place',
    marker: { x: LANDMARKS.shrine.x, y: LANDMARKS.shrine.y },
    symbol: '★',
    dialogue: [
      ['You', 'Warmth of the meadow, frost of the peak... shine again, little heart.'],
    ],
  },
];

/** Small talk for neighbours who are not holding the current quest. */
export const IDLE_LINES = {
  elder: 'The vale is wide, traveller. Follow the roads, and the gold star.',
  keeper: 'Gulls, salt wind, and a lamp to mind. Fine life, this.',
  hermit: 'Mind the snowline, and the mountain minds you.',
  fisher: 'Mirror Lake keeps the sky twice — once up, once down.',
  merchant: 'Apples! Ribbons! A map of the whole vale, nearly free!',
  sage: 'The desert teaches patience. The oasis teaches gratitude.',
  child: 'I saw a star fall behind the windmill! Did you see it too?',
};

/** Where the current quest wants the player, for the tracker and arrow. */
export function questTarget(quest, collectedShards, fromX, fromY) {
  if (!quest) return null;
  if (quest.kind === 'collect') {
    let best = null;
    let bestDistance = Infinity;
    quest.shards.forEach(([x, y], index) => {
      if (collectedShards.has(index)) return;
      const d = (x - fromX) ** 2 + (y - fromY) ** 2;
      if (d < bestDistance) {
        bestDistance = d;
        best = { x, y };
      }
    });
    return best ?? quest.marker;
  }
  return quest.marker;
}
