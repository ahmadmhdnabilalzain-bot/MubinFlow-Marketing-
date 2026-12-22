// The idea of a social piece (LEDGER 4zb): it starts from a person the
// client wants to reach, in one moment of their day, with something at
// stake; everything in the picture belongs to that moment; and it leaves
// the reader with a question they want answered. The writer is told so,
// and what it answers is checked before any picture is paid for.

export const IDEA = 'Start from the buyer. The brief field `positioning`, '
  + 'when given, says who buys, what they put up with today, what that '
  + 'costs them and what is different here; `notYet` is never claimed. '
  + 'Before you write, think of at least three ideas and keep the one '
  + 'that buyer would stop for. Every piece carries `campaign`: {"idea", '
  + '"because", "from", "buyer", "today", "difference", "scene": {"who", '
  + '"moment", "trouble"}, "things": [{"thing", "why"}], "question", '
  + '"passedOver": ["the ideas you dropped, and why"]}. `idea` is one '
  + 'sentence; `because` why this buyer remembers it; `from` the brief '
  + 'field it grows from; `today` what they put up with now; `difference` '
  + 'the one line of `positioning.difference` this piece lands, copied '
  + 'word for word. `scene` is an ordinary working moment of this buyer: '
  + 'who it is, the exact moment, and in `trouble` the friction today. '
  + 'Choose it because it makes that difference visible (the same thing '
  + 'entered twice in two places, a date that nothing told anybody '
  + 'about), never a drama for its own sake: no emergencies, accidents '
  + 'or fear to stir feeling. Be confident and true to size, with a '
  + 'little wit: a buyer who knows the work must nod, not smile at it. '
  + 'People in the pictures are composed and capable: no head in hands, '
  + 'no sighing, no shock. '
  + 'By the last frame they know what is offered and how it differs from '
  + 'what they have. A list of features is bad marketing: show that this '
  + 'is stronger than what they have, by the contrast between their today '
  + 'and their day with us, in one catchy line they would remember '
  + 'tomorrow. Never "the best", "the only" or "the first", never a named '
  + 'rival. `things` lists every object the pictures show and '
  + 'why it is naturally there in that moment: an object that only '
  + 'stands for something else is left out. `question` is what the '
  + 'reader is left wanting to ask, in their own words. This is '
  + 'marketing, not a tour of the product: the reader sees themselves '
  + 'first, and the product enters as the turn of the story. Humour, a '
  + 'surprise or a plain human truth may carry it; showing features does '
  + 'not. Say as proof only what `facts.proof` holds, and when it holds '
  + 'none, claim none; a scene is a scene, never a claim about a real '
  + 'client.';

export const HOOK = 'The first words and the first picture are one hook. '
  + 'They stop the thumb by naming a moment this reader has lived, '
  + 'opening a question, or showing something that does not sit right; '
  + 'the picture says what the words do not, and the words never '
  + 'describe the picture. A line that could stand on another company\'s '
  + 'page is not a hook. The piece pays the hook off honestly.';

import { positioningFaults } from './social-positioning.mjs';

const PARTS = { who: 'the person', moment: 'the moment',
  trouble: 'what is at stake for them' };
const empty = (x) => typeof x !== 'string' || !x.trim();

// an answer is read loosely: anything but a list of things names none
const thingsOf = (c) => (Array.isArray(c?.things)
  ? c.things.filter(Boolean) : []);

/** Why this campaign is not an idea yet, in words the writer can use;
 * with a filed `positioning` it starts from the buyer (4zd). */
export function ideaFaults(campaign, positioning) {
  if (!campaign) return ['the piece names no `campaign`: give the idea, '
    + 'its scene, its things and the question it leaves'];
  const out = [];
  for (const [k, say] of Object.entries(PARTS)) {
    if (empty(campaign.scene?.[k])) out.push(`campaign.scene.${k} is `
      + `empty: name ${say}, from this audience's own day`);
  }
  if (empty(campaign.question)) out.push('campaign.question is empty: '
    + 'say what the reader is left wanting to ask');
  const things = thingsOf(campaign);
  if (!things.length) out.push('campaign.things is empty: list '
    + 'what the pictures show and why each is naturally there');
  for (const x of things) if (empty(x?.why)) out.push(
    `"${x?.thing}" has no reason to be in the picture: give it one from `
    + 'the scene, or leave it out');
  return [...out, ...positioningFaults(campaign, positioning)];
}

// a client who doubts a thing: "what's the point of the keys?", "why the
// lamp?", "remove the cup". Asking for a thing to be bigger is no doubt.
const DOUBT = new RegExp(`\\b(${['why', 'point of', 'relevant', 'relevance',
  'remove', 'take out', 'get rid', 'without', "don'?t (like|want|need)",
  'do not (like|want|need)', 'no more', 'unrelated', 'not relate',
  "(doesn'?t|don'?t|make no) (make )?sense"].join('|')})\\b`, 'i');
const wordsOf = (t) => new Set((t.toLowerCase().match(/[a-z]{3,}/g) ?? [])
  .map((x) => x.replace(/s$/, '')));

// "Shoulder bag and car keys on the desk" is about a bag and keys
const headsOf = ({ thing }) => String(thing).split(/,|\band\b|\//)
  .map((x) => x.replace(/\b(on|at|in|with|from|of)\b.*/i, '').trim()
    .split(/\s+/).at(-1).toLowerCase().replace(/s$/, ''));

/** Things the client questioned that stand in the piece again: whatever
 * reason the writer now gives, the client has already asked about it. */
export function questionedFaults(asked, w) {
  if (!asked || !DOUBT.test(asked)) return [];
  // "Why the lamp? Keep the keys." doubts the lamp alone
  const said = wordsOf(asked.split(/[.!?;\n]|\bbut\b/i)
    .filter((s) => DOUBT.test(s)).join(' '));
  const heads = thingsOf(w.campaign).flatMap(headsOf);
  return [...new Set(heads)].filter((h) => h.length > 2 && said.has(h))
    .map((h) => `the client already questioned the ${h} ("${asked}"): `
      + 'take it out of `things`, of every `picture` and of the words');
}

/** A carousel that is a tour of screens: no slide after the cover is a
 * scene, or the screens outnumber the scenes. */
export function tourFaults(w) {
  if (w.kind !== 'carousel' || !w.design?.slides) return [];
  const later = w.design.slides;
  const scenes = later.filter((s) => !empty(s.picture)).length;
  return scenes * 2 >= later.length ? [] : [`only ${scenes} of the ${
    later.length} slides after the cover carry a scene: a carousel tells `
    + 'the story in pictures. Give at least half of them their own '
    + '`picture`, the next moment of the same scene; a product screen is '
    + 'for the slide where it is the proof'];
}
