// The one exemption from the answer block (the lead's ruling on 4tc 21):
// the h1 of a home page whose headline and lead are the signed concept's
// own words, word for word, and only when the next section answers under
// its own h2 in 40 to 60 words. Nothing else is exempt.
import { words } from './seo-geo-page.mjs';

export const ANSWER = [40, 60];
const bare = (t) => String(t ?? '').replace(/\s+/g, '');

/** The signed first-screen pairs, per language. The Arabic counts only
 * beside an English that is the concept's own, word for word. */
export function signedScreenOf(concept, first) {
  const headline = String(concept?.headline ?? '').split(' / ')[0];
  const own = first?.headline && first.lead
    && bare(first.headline.en) === bare(headline)
    && bare(first.lead.en) === bare(concept?.message);
  if (!own) return [];
  return Object.keys(first.lead).map((lang) => ({
    headline: first.headline[lang], lead: first.lead[lang] }));
}

/** Whether a home page's first heading is excused. `headings`: the
 * page's H1s and H2s with their answers, in order. */
export function isSignedScreen(headings, signed = []) {
  const [h1, what] = headings;
  if (h1?.level !== 1 || what?.level !== 2) return false;
  const n = what.answer ? words(what.answer) : 0;
  return n >= ANSWER[0] && n <= ANSWER[1] && signed.some((s) =>
    bare(h1.text) === bare(s.headline) && bare(h1.answer) === bare(s.lead));
}
