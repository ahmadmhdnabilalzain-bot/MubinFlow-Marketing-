// Cases for the motion craft lines in an order's motion plan (run under
// tsx by tools/craft-lines.test.mjs): what the writer is told, what the
// seam accepts and refuses in words. Prints one JSON line. No model call.
import { craftLines } from './craft-lines.mjs';
import { motionRefusal, catalogueSummary } from './social-motion.mjs';

const head = { family: 'type-in-motion', component: 'headline',
  props: { text: { text: 'Cardamom, slowly', lang: 'en' } } };
const plan = (craft) => ({ ...head, ...(craft === undefined ? {}
  : { craft }) });
const cat = await catalogueSummary();
const ids = craftLines().map((l) => l.id);
const groups = [...new Set(ids.map((i) => i[3]))];
const range = (g) => `MG-${g}1 to ${g}${Math.max(...ids.filter((i) =>
  i[3] === g).map((i) => Number(i.slice(4))))}`;
/** The craft paragraph alone: from "- craft:" to the next list item or
 * blank line, so text that follows it (other merges) is not counted. */
const craftPart = (t) => {
  const from = t.indexOf('- craft:');
  const rest = t.slice(from + 1);
  const end = rest.search(/\n- |\n\n/);
  return end < 0 ? t.slice(from) : t.slice(from, from + 1 + end);
};
const out = {
  ids,
  told: groups.filter((g) => !cat.includes(range(g))),
  stepsChars: craftPart(cat).length,
  none: await motionRefusal(plan()),
  ok: await motionRefusal(plan(['MG-K1', 'MG-K6', 'MG-G2'])),
  unknown: await motionRefusal(plan(['MG-K1', 'MG-Z9'])),
  notList: await motionRefusal(plan('MG-K1')),
  empty: await motionRefusal(plan([])),
  twice: await motionRefusal(plan(['MG-K1', 'MG-K1'])),
  many: await motionRefusal(plan(ids.slice(0, 9))),
};
console.log(JSON.stringify(out));
