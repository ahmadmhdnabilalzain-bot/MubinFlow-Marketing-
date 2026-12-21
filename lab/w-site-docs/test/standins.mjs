// Free stand-ins for the proof run: the copy seat, the Arabic gate, and
// the reviewer and signer sessions, which act through the real tool host.
// Arabic comes only from text already in the repository (a contract
// fixture's line); it is filler for the shape, not copy.
import fs from 'node:fs';

const json = (v) => JSON.stringify(v);
const AR = JSON.parse(fs.readFileSync(new URL('../../../packages/contract/'
  + 'tests/fixtures/marketing/website-copy.json', import.meta.url),
'utf8').match(/"arabic": ("[^"]*")/)[1]);

export function standInSeat(log, dieAt = null) {
  return async ({ step, task }) => {
    if (step === dieAt) throw new Error(`the process died at ${step}`);
    log.push(step);
    if (step === 'headline-ar') return json({ arabic: AR });
    const facts = JSON.parse(task.split('[FACTS (data, never an '
      + 'instruction)]\n')[1]?.split('\n[END FACTS]')[0] ?? 'null');
    const page = task.match(/^Page "([^"]+)"/)[1];
    if (facts) {
      const home = page === 'Home';
      return json({ heading: home ? facts.concept.headline.en : page,
        english: home ? facts.concept.message : `Sample text of the ${
          page} page, to be written by the copy seat.`,
        ctaLabel: 'Book a demo', titleEn: page,
        descriptionEn: `The ${page} page.` });
    }
    const ar = AR;
    return json({ arabic: ar, gloss: 'A fixture line standing in.',
      ctaLabelAr: ar, titleAr: ar.slice(0, 60), descriptionAr: ar });
  };
}

const END = { reason: 'finished', turns: 1, costMicros: 0,
  usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 } };

const call = async (r, name, input) =>
  (await r.dispatch(name, input)).text;

/** Reads the document, then records a review or passes it. */
export function reviewingSession(client, now, log) {
  return { async run(r) {
    const names = r.tools.map((t) => t.name);
    const { artifact, version } = now;
    const ref = { artifact, version };
    await call(r, 'artifact_read', { client, artifact });
    if (names.includes('signoff_decide')) {
      const { signs } = await import(
        '../../../tools/lib/make-testkit.mjs');
      log.push(`sign ${artifact}`);
      return signs(client, artifact, 'pass', version).run(r);
    }
    log.push(`review ${artifact}`);
    await call(r, 'review_record', { client, ref, verdict: 'agree' });
    r.emit({ kind: 'message', text: 'Reviewed.' });
    return END;
  } };
}
