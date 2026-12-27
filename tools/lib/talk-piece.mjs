// Which piece, and which version of its work, an open talk is on.
import crypto from 'node:crypto';
import { actionContext, withActions } from './actions.mjs';

export const printOf = (v) => crypto.createHash('sha256')
  .update(Buffer.isBuffer(v) ? v : String(v)).digest('hex').slice(0, 12);

/** The version of the work: the task, and the pictures shown with it, or
 * the caller's own `pieceVersion` where what it shows moves from run to
 * run. */
export function versionOf({ task, files = [] }) {
  const shown = actionContext().pieceVersion
    ?? files.map((f) => printOf(f.bytes ?? f)).join();
  return printOf(shown ? `${task}\0${shown}` : task);
}

/** Runs `fn` as the piece at `slot`, under the order's pieceId where one
 * is set: a place, never anything read off the work itself. `more`: what
 * else the calls under it carry. */
export function atPlace(slot, fn, more = {}) {
  const pieceId = [actionContext().pieceId, slot].filter(Boolean).join('/');
  return withActions({ ...(pieceId ? { pieceId } : {}), ...more }, fn);
}
