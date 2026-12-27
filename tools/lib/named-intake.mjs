// The signed intake an order names is the client's own words. One that
// cannot be read is said aloud: it never reads as "they answered nothing".
import fs from 'node:fs';
import path from 'node:path';

/** The named intake, which is a record of answers: a file that holds
 * anything else (a list, a bare word) is no intake. */
export function intakeIn(file) {
  const v = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));
  if (!v || typeof v !== 'object' || Array.isArray(v)) {
    throw new Error('it holds no intake record');
  }
  return v;
}

/** The one rule of every reader of the named intake. A paper the order
 * names that is not there throws, whatever its kind; a chat intake that
 * is there and cannot be read (`why`) throws too. A stand-in brief is a
 * text file, so it failing to parse says nothing. */
export function mustRead(order, why) {
  const file = order?.intake?.file;
  if (!file) return;
  const there = fs.existsSync(file);
  if (there && (why === undefined || order.intake.kind !== 'chat')) return;
  const what = why?.code ?? why?.message ?? why ?? 'ENOENT';
  throw Object.assign(new Error(`unreadable: the intake ${file} the order `
    + `names cannot be read from ${process.cwd()} (${what})`),
  { unprepared: true });
}
