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

const AWARENESS = 'The goal is brand awareness: find one idea people will '
  + 'remember with the brand name on it, specific to this business. No '
  + 'hard sell, no lead form, no demo booking as the main line.';

const MUST_NOT = 'The brief field `mustNotSay` is what the client has '
  + 'forbidden: none of it in any caption, picture, script or design.';

/** The text to append for `forms` (the asked forms, in words) and the
 * brief; '' when nothing applies. */
export function guidesFor(forms, brief) {
  const all = (forms ?? []).join(' ');
  const out = [];
  if (/aware/i.test(brief?.goals ?? '')) out.push(AWARENESS);
  if (brief?.mustNotSay?.length) out.push(MUST_NOT);
  if (/carousel/i.test(all)) out.push(CAROUSEL);
  if (/film/i.test(all)) out.push(FILM, fs.readFileSync(FILM_GUIDE, 'utf8'));
  return out.length ? `\n\n${out.join('\n\n')}` : '';
}
