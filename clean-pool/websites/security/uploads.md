# Uploads: what a visitor sends us is not to be trusted

Ask for a file only when the business cannot work without it.
- `accept=".pdf,.jpg,.png,.webp"` on the field (help, not a check).
- On the server: size limit; an allow list of kinds; the first bytes match
  the kind; a new random name (never theirs); store outside the web root or
  in private storage; never run it.
- No SVG, HTML or office files with macros unless there is a named need.
- A PDF can carry script: scan it, and never show it inline to other
  visitors (OWASP).
- Photos carry location data: re-encode to strip it before anyone sees them.
- Limit the whole request at the server too (`client_max_body_size`).

As run here:
```js
import { randomUUID } from 'node:crypto';
export const MAX = 5 * 1024 * 1024;
const KINDS = {
  jpg: [[0, 'ffd8ff']], png: [[0, '89504e470d0a1a0a']],
  pdf: [[0, '255044462d']], webp: [[0, '52494646'], [8, '57454250']],
};
export function accept(name, bytes) {
  if (bytes.length === 0 || bytes.length > MAX) return { why: 'size' };
  const ext = /\.([a-z0-9]+)$/i.exec(name)?.[1].toLowerCase()
    .replace('jpeg', 'jpg');
  const marks = KINDS[ext];
  if (!marks) return { why: 'kind' };
  const is = marks.every(([at, hex]) => bytes.subarray(at, at + hex.length / 2)
    .toString('hex') === hex);
  return is ? { save: `${randomUUID()}.${ext}` } : { why: 'content' };
}
```
Checked with: a JPEG (saved under a new name), the same bytes called `.png`,
`.php` and `.svg` (refused), and one over 5 MB (refused). The first bytes
prove a kind, not that a file is harmless: scanning is a separate step.
Re-encoding and scanning: not in the pool yet.
