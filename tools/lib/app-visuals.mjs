// The client app's visual files and where each came from (LEDGER 4wx).
// A visual is a stylesheet of the app, or a picture or film it serves.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/** The app's look as it stood when the check was built (4wx): the only
 * files that may stand without an order, and only unchanged. */
export const HAND_MADE = [
  'apps/web/public/icons/icon-192.png',
  'apps/web/public/icons/icon-512.png',
  'apps/web/public/icons/maskable-512.png',
  'apps/web/src/app/globals.css',
  'apps/web/src/styles/app-tokens.css',
  'apps/web/src/styles/owner-theme.css',
];

const VISUAL = /\.(css|svg|png|jpe?g|webp|avif|gif|mp4|webm|lottie)$/i;

/** [file, sha256] of every visual file of the app. */
export function visualFiles(root) {
  return ['apps/web/public', 'apps/web/src'].flatMap((top) => {
    const at = path.join(root, top);
    if (!fs.existsSync(at)) return [];
    return fs.readdirSync(at, { recursive: true })
      .filter((f) => VISUAL.test(f))
      .map((f) => `${top}/${f.split(path.sep).join('/')}`);
  }).sort().map((f) => [f, createHash('sha256')
    .update(fs.readFileSync(path.join(root, f))).digest('hex')]);
}

function inOrder(root, order, sha) {
  try {
    const o = JSON.parse(fs.readFileSync(path.join(root, order), 'utf8'));
    return JSON.stringify(o.records ?? []).includes(sha);
  } catch { return false; }
}

/** `list`: { files: { file: { sha256, order? } } }. */
export function appVisualFaults(root, list) {
  return visualFiles(root).flatMap(([f, sha]) => {
    const row = list.files[f];
    if (!row) return [`${f}: no record of where it came from`];
    if (row.order) {
      return row.sha256 === sha && inOrder(root, row.order, sha) ? []
        : [`${f}: ${row.order} holds no record of these bytes`];
    }
    if (!HAND_MADE.includes(f)) return [`${f}: not the app's old look, so `
      + 'it needs the order that made it (4wx)'];
    return row.sha256 === sha ? [] : [`${f}: changed by hand: app visuals `
      + 'are made through an order (4wx)'];
  });
}
