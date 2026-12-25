// Who wires the fresh read without the seat that ends its talk (LEDGER
// 5dg). Takes [file name, text] pairs.
const WIRED = /secondRead:\s*(\(ask\)\s*=>\s*)?askSenior/;

export const callers = (files) => files.filter(([, t]) => WIRED.test(t));

export const unended = (files) => callers(files)
  .filter(([, t]) => !/talkAsk:/.test(t)).map(([f]) => f);

/** What is wrong with the seat a returned piece's talk is asked by, in
 * the social wiring: it must be the imported one, not a local of its
 * name, which would be the `(task, channel)` seat. */
export function shadowed(text) {
  const name = /talkAsk = given \? undefined : (\w+),/.exec(text)?.[1];
  const imported = name && new RegExp(`talkSeat as ${name} \\}`).test(text);
  return imported && /secondRead: askSenior, talkAsk/.test(text) ? ''
    : 'the talk seat is not the imported (talk, text) seat';
}
