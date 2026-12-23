// A piece written again: for the client's change, or for a review.
import { refusedFaults } from './social-refused.mjs';
import { positioningFaults } from './social-positioning.mjs';
import { keepLine, keptIdea } from './social-order-sorted.mjs';
import { leftToDesigner } from './social-layout-seam.mjs';
import { DESIGNED, roundOf, mended, passOver } from './social-order-kept.mjs';

export function changeDoors(k) {
  const {
    catalogue, agents, door, written, briefOf, gated, tagged, resume, sortOf,
    setOfPiece, chooseIdea, designed, vetted
  } = k;
  const rewritten = async (c, o, p, request, again = false) => {
    const old = written(c, o, p.id);
    // the client's own words are sorted first (4zd)
    const sort = await sortOf(c, o, p.request || request, old);
    const b = await briefOf(c, o);
    const set = await setOfPiece(c, o, p.id, request,
      { wanted: sort.standOn });
    // an answer already written for this request, by a run that stopped
    // before it was drawn, is taken up where it stood (never a film: its
    // new script is the client's to approve first); one kept with its
    // faults marked is not paid for again
    const resumed = !again && DESIGNED.has(old.kind)
      && old.answers === roundOf({ ...p, request })
      && (Boolean(old.left) || (!positioningFaults(old.campaign,
        b.positioning, set).length
        && !refusedFaults(set.things, old, set.passed).length));
    if (resumed) {
      return { old, w: leftToDesigner(old, old.design), resumed };
    }
    const other = sort.standOn && sort.standOn !== old.campaign?.difference;
    const anew = sort.newIdea || Boolean(other) || !old.campaign?.idea;
    // new ideas are chosen only when the client turned this one down, or
    // asked for another strength
    const chosen = anew ? await chooseIdea(c, o, { id: p.id, request,
      kind: old.kind, wanted: sort.standOn, fresh: again,
      passed: sort.newIdea && old.answers !== roundOf({ ...p,
        request: p.request }) ? old.campaign?.idea : undefined }) : '';
    const line = anew ? chosen : keepLine(old.campaign, request);
    const asked = { ...old, caption: p.caption };
    const to = line ? `${request}\n${line}` : request;
    const make = async () => gated(c, o, await door('social-revise',
      'copywriter', c, o, async () => agents.revise(b, asked, to,
        catalogue)));
    let w = await (again ? make() : resume(c, o, 'change', { asked, to,
      round: roundOf({ ...p, request }) }, make));
    w = await tagged(c, o, await designed(c, o, await vetted(c, o, w),
      request, p.id, line, !anew));
    if (!anew) w = keptIdea(w, old);
    else passOver(w, old, request, sort.newIdea && !again
      && old.answers !== roundOf({ ...p, request }));
    return { old, w, resumed };
  };
  const reviewed = async (c, o, p, review, cover, only = []) => {
    const old = written(c, o, p.id);
    const b = await briefOf(c, o);
    // the line is accepted; what is seen follows the review, not the old
    // scene, and every repair is told it again
    const idea = `the cover line, word for word: ${
      JSON.stringify(cover || (old.design?.copy?.en?.headline ?? ''))}. `
      + `The lead's `
      + `review rules what is seen and said: ${review}`;
    const ask = `The idea is accepted, with ${idea}\nWrite the campaign, `
      + 'the pictures and the words anew to it.';
    const w = await tagged(c, o, await designed(c, o, await vetted(c, o,
      await gated(c, o, await door('social-revise', 'copywriter', c, o,
        async () => agents.revise(b, { ...old, caption: p.caption }, ask,
          catalogue)))), p.request, p.id, idea, true));
    // the accepted cover line stands word for word
    const line = cover || old.design?.copy?.en?.headline;
    if (line && w.design?.copy?.en) w.design.copy.en.headline = line;
    // a cover line the lead typed is not the writer's
    if (cover && cover !== old.design?.copy?.en?.headline) w.seat = 'lead';
    return { w: only.length ? mended(old, w, only) : w };
  };
  return { rewritten, reviewed };
}
