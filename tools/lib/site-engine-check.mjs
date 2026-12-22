// The Arabic gate's free engine checks, run before a paid gate round
// (W-SITE-DOCS): a line they fault goes back to our writer first.
import { register } from 'tsx/esm/api';

register();
const gate = await import('../../packages/arabic-gate/src/index.ts');

const ARABIC = /[\u0621-\u064A]/;

/** ["id: fault"]; `brand` is the name kept in Latin letters. */
export function engineFaults(lines, brand) {
  const sent = lines.filter((l) => ARABIC.test(l.ar ?? ''))
    .map(({ id, ar, en }) => ({ id, ar, ...(en ? { en } : {}) }));
  return gate.marketingEngineFaults(sent, brand ? { name: brand }
    : undefined).map((f) => `${f.line}: ${f.message} ("${f.excerpt}")`);
}

/** The lines `back` answered, paired with the English that was sent. */
export const pairedFaults = (sent, back, brand) => engineFaults(sent
  .map((l) => ({ ...l, ar: (back ?? []).find((x) => x.id === l.id)?.ar })),
brand);
