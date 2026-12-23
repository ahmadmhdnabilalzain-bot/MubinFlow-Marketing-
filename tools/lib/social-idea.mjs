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
  + '"because", "from", "buyer", "today", "difference", "opens": {"who", '
  + '"at"}, "scene": {"who", '
  + '"moment", "trouble"}, "things": [{"thing", "why"}], "question", '
  + '"passedOver": ["the ideas you dropped, and why"]}. `idea` is one '
  + 'sentence; `because` why this buyer remembers it; `from` the brief '
  + 'field it grows from; `today` what they put up with now; `difference` '
  + 'the one line of `positioning.difference` this piece lands, copied '
  + 'word for word; the opening piece of a campaign takes the first one, '
  + 'the main contrast, and each later piece a different one, unless the '
  + 'client asks for one. `opens` is who is on the cover ("buyer" or '
  + '"team", the people with them) and `at` where: the place this moment '
  + 'really happens to them, as the brief says (home, a car, a clinic, a '
  + 'shop, their workplace), unless the client asks otherwise. `scene` is '
  + 'an ordinary moment of this buyer\'s own day: who it is, the exact '
  + 'moment, and in `trouble` the friction today. Choose it because it '
  + 'makes that difference visible (a wait that need not happen, a thing '
  + 'done twice, a question nobody answers), never a drama made up to stir '
  + 'feeling: no emergencies, accidents or fear that are not this buyer\'s '
  + 'real matter. Be confident and true to size, with a little wit: a '
  + 'buyer who knows the moment must nod, not smile at it. '
  + 'People in the pictures are composed and at ease: no head in hands, '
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
  + 'marketing, not a tour of what is sold: the reader sees themselves '
  + 'first, and the offer enters as the turn of the story. Humour, a '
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
export function ideaFaults(campaign, positioning, set) {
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
  return [...out, ...positioningFaults(campaign, positioning, set)];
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
