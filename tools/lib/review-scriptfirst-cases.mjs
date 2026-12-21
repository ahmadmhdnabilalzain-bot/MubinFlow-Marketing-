// Cases for tools/review-scriptfirst-faults.test.mjs (run under tsx):
// the plan the writer made against the script the client edited.
import { scriptFaults, scriptOf } from './social-order-script.mjs';

const w = (text) => ({ film: { shots: [{ seconds: 6, scene: 'A pour',
  line: 'Fresh bread', text }] } });
const edited = scriptOf(w('Open 8 to 10')).en;
const asked = edited.replace('Open 8 to 10', 'Free coffee today');
console.log(JSON.stringify({
  same: scriptFaults(edited, w('Open 8 to 10')),
  textDropped: scriptFaults(asked, w('Open 8 to 10')),
  textKept: scriptFaults(asked, w('Free coffee today')) }));
