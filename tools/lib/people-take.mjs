// One take through the five-step loop (LEDGER 4ty): draft (small),
// review, adjust, final.
import { createHash } from 'node:crypto';
import { asPiece, pieceAt } from './paid-piece.mjs';
import { placeNow } from './paid-place.mjs';
import { unbanned } from './people-brief.mjs';
import { ROLES } from './people-cast.mjs';
import { meteredAsk } from './people-read.mjs';
import { enlarge } from './people-size.mjs';
import { renderPeople, SIZES } from './people-render.mjs';

const sha = (x) => createHash('sha256').update(x).digest('hex')
  .slice(0, 12);

/** The seat's call, metered under the job. */
export const seatOf = (job, d) => meteredAsk(job, d.ask);

// Meta tags references @Image1; the others count them in words
const tagged = (role, model) => (model === 'muse_image_2' && role
  ? role.replace('Image 1', '@Image1').replace('image 2', '@Image2')
  : role);

export async function takeOf(o, { task, uploads, people = true,
  role = ROLES, sizes = SIZES, files = [], lines = [] }) {
  const { generateWith } = await import('./gen-loop-ports.mjs');
  const { job, dir, ratio, d, model } = o;
  const head = tagged(role, model);
  let sent;
  let refused;
  const open = [];
  // `paidPiece` names a take its `of` must not (an older part keeps its key)
  const piece = o.piece ?? o.paidPiece ?? placeNow();
  const places = [];
  const filed = () => places.splice(0).forEach((p) => p.filed());
  const render = async ({ plan, stage, planId }) => {
    const prompt = plan;
    // a final takes the size its largest use asks (people-size.mjs)
    const size = stage === 'final' ? o.finalSize ?? sizes.final
      : sizes[stage];
    sent = { prompt, size, model, planId };
    const buy = () => renderPeople({ model, size, prompt,
      ratio, uploads, step: `social-people-${stage}`,
      planId: planId ?? o.planId, job, dir, d, work: o.work })
      .catch((e) => {
        if (e.underAge) { refused = e; at?.refused(); }
        throw e;
      });
    // one name for the piece and make until it is filed (paid-piece.mjs)
    const at = piece && dir && pieceAt(dir, `take:${job}:${piece}:${ratio}:${
      model}:${stage}:${placeNow()?.split(':').at(-1)}`, task, placeNow());
    if (at) places.push(at);
    const got = await asPiece(at, buy);
    if (got.stored) open.push(got.stored);
    return { content: got.bytes, files: [{ name: 'picture.png',
      bytes: got.bytes }], note: 'the picture', costUsd: got.costUsd,
    model, route: 'fal', paidRecords: got.paidRecords };
  };
  const r = await generateWith({ id: `${job}:people`, kind: 'picture',
    service: 'social', madeBy: 'gateway', premakeConfig: d.premake, task,
    // the next take of a place is new work, whatever its words
    place: placeNow(),
    people, model, edit: uploads.length > 0, planCheck: d.planCheck,
    // the role words of the references stand in the reviewed prompt, and
    // a banned word goes back to the writer: code edits nothing after
    // a picture of another size or from other references is another work
    of: [o.piece ?? '', ratio, model, ...uploads.map((u) => sha(u.bytes))],
    fixed: [...(head && uploads.length ? [head] : []), ...lines],
    // pictures the writer is shown; the image model has `uploads` only
    ...(files.length && { files }),
    faults: (text) => (unbanned(text) === text ? []
      : ['it holds a banned word of the people brief']),
    // candidates share their words, so only a refused one is filed
    shelf: { dir } },
  seatOf(job, d), { config: d.config, render, folder: dir && { dir, job } })
    .catch((e) => { throw refused ?? e; });
  if (refused) throw refused;
  if (r.held) throw new Error('review held (4ts): the frame is a stand-in');
  const big = o.enlarge && { bytes: enlarge(r.content, o.enlarge),
    enlarged: { ...o.enlarge, from: sent.size, by: 'lanczos' } };
  // called once the take is on file: only then are its jobs let go
  const stored = () => {
    open.splice(0).forEach((done) => done());
    filed();
  };
  return { ...sent, bytes: r.content, costUsd: r.costUsd,
    loop: r.record, stored, ...big };
}
