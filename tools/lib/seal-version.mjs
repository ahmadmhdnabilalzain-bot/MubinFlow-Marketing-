// The words filed are the words reviewed: where a version already filed
// would now be filed with other text, that text is a new version before
// any review reads it.
import fs from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { docOf, logEvent } from './make-util.mjs';

/** The sealed body of `doc` when `file` holds this same version with
 * other text; else null. */
export function refiled(seal, doc, file) {
  if (!seal || !fs.existsSync(file)) return null;
  const filed = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (filed.envelope?.version !== doc.record.envelope.version) return null;
  const body = structuredClone(doc.record.body);
  seal(body);
  return isDeepStrictEqual(filed.body, body) ? null : body;
}

/** The document to review: `doc`, or a next version holding the text as
 * it would now be filed. A store that refuses it stops the run. */
export async function sealedVersion(w, doc, seal, file) {
  const body = refiled(seal, doc, file);
  if (!body) return doc;
  const { envelope } = doc.record;
  const version = envelope.version + 1;
  const made = await w.store.create(w.client, 'document', { ...doc.record,
    envelope: { ...envelope, version, status: 'in-review', reviews: [] },
    body });
  if (!made.ok) {
    throw new Error(`make-seal: version ${version} was not stored: ${
      JSON.stringify(made)}`);
  }
  const ART = envelope.artifact;
  await logEvent(w, { kind: 'agent', id: 'lead' }, 'version-saved', ART,
    `${ART}-v${version}`, 'the text as it is filed, for its review');
  return docOf(w, ART);
}
