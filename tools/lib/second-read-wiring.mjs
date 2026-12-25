// Who wires the fresh read without the seat that ends its talk (LEDGER
// 5dg). Takes [file name, text] pairs.
const WIRED = /secondRead:\s*(\(ask\)\s*=>\s*)?askSenior/;

export const callers = (files) => files.filter(([, t]) => WIRED.test(t));

export const unended = (files) => callers(files)
  .filter(([, t]) => !/talkAsk:/.test(t)).map(([f]) => f);
