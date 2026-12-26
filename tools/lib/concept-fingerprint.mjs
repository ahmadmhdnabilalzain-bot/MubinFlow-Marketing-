// The fingerprint of a concept set. A leaf of its own, so a seed that
// only names the set loads nothing that reaches the talks.
const list = (v) => (Array.isArray(v) ? v : []);

/** The fingerprint of the approved set, the same as the contract's
 * (cyrb53 over the five as shown): a changed concept changes it. */
export function conceptFingerprint(list) {
  const text = [...list].filter((c) => c.status === 'approved')
    .sort((a, b) => a.id.localeCompare(b.id)).map((c) => [c.id,
      c.centralIdea, c.headline, c.message, c.leadBelief, c.statement,
      c.lookAndFeel, list(c.layout).join('>'), list(c.palette).join(','),
      c.heroTreatment, c.pagePicture?.prompt].join('|')).join('\n');
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}
