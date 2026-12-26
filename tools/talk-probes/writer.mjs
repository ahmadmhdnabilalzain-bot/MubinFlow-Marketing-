// The later step of a ruling on a website document: its writer is asked by
// lib/site-ruled.mjs, the road `make` takes. The writer is the probe's own
// seat call.
import 'tsx';
import { remade, rewritten, ruledOn } from '../lib/site-ruled.mjs';

export const REFUSED_LINE = 'The refused line of the document.';

/** What a writer asked on the ruling answers: under `same`, nothing new. */
export const writerSays = () => JSON.stringify({ body: { line:
  process.env.TALK_PLANT === 'same' ? REFUSED_LINE
    : 'The line written on the ruling.' } });

/** The ruled talks of `artifact` on `ctx`, taken to their writer. */
export async function writerStep(ctx, artifact) {
  const due = ruledOn(ctx.order, artifact);
  if (!due.length) return;
  let doc = { envelope: { artifact: 'arabic-brand-sheet', version: 3 },
    body: { line: REFUSED_LINE } };
  await remade({ ctx, due, read: async () => doc,
    make: async (words) => {
      const body = await rewritten({ ctx, facts: {}, order: ctx.order,
        record: doc, words });
      doc = { ...doc, body };
      return doc;
    } });
}
