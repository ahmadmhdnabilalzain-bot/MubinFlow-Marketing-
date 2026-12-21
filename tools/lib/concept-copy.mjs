// LEDGER 4qm: the headline and message of each approved concept of our
// own site read like a leading software company's first screen. The
// copy gate (copy-gate.mjs) names each fault in plain English; here its
// faults are put against the concept. A client's concept is another
// business's, so only the agency-only job is held to the software words.
import { englishOf, firstScreenFaults } from './copy-gate.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

/** Faults of one concept's first-screen copy; [] when it passes. */
export function conceptCopyFaults(c) {
  const lead = englishOf(c.message);
  return firstScreenFaults({ headline: englishOf(c.headline), lead },
    { category: 'software', brand: 'MubinFlow' })
    .map((f) => `concept ${c.id}: ${f} (4qm)`);
}

/** Copy faults over the approved concepts of a made document. */
export function conceptCopyProblems(body, job) {
  if (job !== 'agency-only') return [];
  return list(body?.landingConcepts).filter((c) => c.status === 'approved')
    .flatMap(conceptCopyFaults);
}
