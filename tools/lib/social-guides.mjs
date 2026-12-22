// What the copywriter is told for this call, beyond the standing rules:
// only the guides the asked forms and the order's goal need. Plain text
// appended to the writer's task.
import fs from 'node:fs';

const FILM_GUIDE = new URL('../../skills/social-media-manager/playbooks/'
  + 'generated-film-for-reels.md', import.meta.url);

const FILM = 'For the `film` piece: kind "reel" with `film`, no `motion`. '
  + 'Build it on one idea with a beginning, a turn and an end: the first '
  + 'shot earns the next, the brand name arrives where the idea pays off. '
  + 'Follow the guide below exactly.';

const CAROUSEL = 'For the carousel: kind "carousel" with `design`. `copy` '
  + 'is the cover: a headline that makes the reader swipe. `slides` are '
  + 'the later frames, three to six, each {"en":{"headline","body"},'
  + '"ar":{...}}: one point a frame, each following from the one before, '
  + 'the last one closing the idea with the brand name. Never a list of '
  + 'features, never the same frame twice.';

const STATIC = 'For the static post: kind "post" with `design`. One '
  + 'headline of a few words that carries the idea and reads at thumb '
  + 'size, with the brand name in the design. The picture is one '
  + 'specific, art-directed moment (name the subject, the light, the '
  + 'lens and the empty space left for the words), never a laptop on a '
  + 'desk or a skyline by habit.';

const MOTION = 'For the motion piece: kind "reel" with `motion`, no '
  + '`film`. Words in motion carry the idea: a hook readable in the '
  + 'first second, one turn, then the brand name. Use few words, large, '
  + 'each held long enough to read in English and in Arabic.';

const COLOURS = 'The brief field `brandColours` holds the client\'s '
  + 'ground, ink and accent: the picture, the scenes and the design sit '
  + 'in that palette and light (name colours in words in a scene).';

const OFFER = 'The brief field `offer` is what this business does: the '
  + 'idea grows from it, and claims nothing beyond it.';

const RULES = 'The brief field `claimRules` holds the client\'s rules on '
  + 'claims: obey each one that bears on a social post; those about '
  + 'their website ask nothing of you.';

const AWARENESS = 'The goal is brand awareness: find one idea people will '
  + 'remember with the brand name on it, specific to this business. No '
  + 'hard sell, no lead form, no demo booking as the main line. The '
  + 'pieces of one order are one campaign: the first sets one idea that '
  + 'a still, a carousel, a motion film and a filmed scene can each '
  + 'carry, and the later ones keep it; a rule against repeating an '
  + 'idea is about earlier orders.';

const MUST_NOT = 'The brief field `mustNotSay` is what the client has '
  + 'forbidden: none of it in any caption, picture, script or design.';

/** The text to append for `forms` (the asked forms, in words) and the
 * brief; '' when nothing applies. */
export function guidesFor(forms, brief) {
  const all = (forms ?? []).join(' ');
  const out = [];
  if (/aware/i.test(brief?.goals ?? '')) out.push(AWARENESS);
  if (brief?.mustNotSay?.length) out.push(MUST_NOT);
  if (brief?.claimRules?.length) out.push(RULES);
  if (brief?.offer) out.push(OFFER);
  if (brief?.brandColours) out.push(COLOURS);
  if (/kind post/i.test(all)) out.push(STATIC);
  if (/`motion`/i.test(all)) out.push(MOTION);
  if (/carousel/i.test(all)) out.push(CAROUSEL);
  if (/film/i.test(all)) out.push(FILM, fs.readFileSync(FILM_GUIDE, 'utf8'));
  return out.length ? `\n\n${out.join('\n\n')}` : '';
}
