// The small rules the social order's seams share: what was refused, what a
// mend keeps and which text answers which change.
import { screensOf } from './social-layout.mjs';

export const root = new URL('../../', import.meta.url).pathname;
/** The social order's seams. Every model call goes through the door:
 * it is made under the order's job, step, role and order id, so the
 * usage line records the rules and the brief it carried. */
export const SCRIPT_KEPT = 'the fix would change the approved script: our '
  + 'team decides';
export const DESIGNED = new Set(['post', 'carousel']);
// the change round a text answers: kept with it, so a stop in the middle
// takes the text up again instead of asking for another
export const roundOf = (p) => `${p.revised ?? 0} ${p.request}`;
// the idea the client passed over is kept with the piece by code, so no
// later piece comes back to it (4zd)
// one comment of the client refuses the one idea it was said of: what was
// later recorded under the same words was a draft of ours
export function refusedOf(campaigns) {
  const seen = new Map();
  for (const line of campaigns.flatMap((x) => x?.refused ?? [])) {
    const said = line.split(' (the client: ')[1] ?? line;
    if (!seen.has(said)) seen.set(said, line);
  }
  return [...seen.values()];
}
// the kept piece with only the named slides (1 is the cover) taken anew
export function mended(old, made, only) {
  const [copy, ...slides] = [old.design.copy, ...old.design.slides].map(
    (f, i) => (only.includes(i + 1)
      ? [made.design?.copy, ...made.design?.slides ?? []][i] ?? f : f));
  return { ...old, design: { ...old.design, copy, slides } };
}
// a draft nobody was shown is passed over, never called the client's refusal
export function passOver(w, old, request, shown = true) {
  const idea = old.campaign?.idea;
  if (!idea || !w.campaign || w.campaign.idea === idea) return;
  const line = shown
    ? `${idea} (the client: ${JSON.stringify(request)})` : idea;
  const before = [old.campaign.passedOver ?? [],
    w.campaign.passedOver ?? []].flat();
  w.campaign = { ...w.campaign,
    passedOver: [...new Set([...before, line])],
    refused: [...new Set([...old.campaign.refused ?? [],
      ...(shown ? [line] : [])])] };
}
export const screened = (brand) => ({ ...brand, screens: screensOf(brand) });
export const sameDesign = (a, b) => JSON.stringify(a.design ?? null)
  === JSON.stringify(b.design ?? null);
