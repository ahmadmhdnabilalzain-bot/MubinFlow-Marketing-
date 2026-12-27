// What a walk may swallow: the death it planned, and a run that ends held,
// which is the road saying so. Any other throw fails the walk.

const planned = (e) => /DIED|process died/.test(String(e?.message))
  || Boolean(e?.held) || e?.name === 'TalkHeld'
  // the roads that say their hold in words of their own
  || /not confirmed|is held|talk holds/.test(String(e?.message));

/** For `run().catch(walkThrow)`. */
export function walkThrow(e) {
  if (!planned(e)) throw e;
}
