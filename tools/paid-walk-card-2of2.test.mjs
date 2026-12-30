// The paid walk's card command, in two files by write number: in one it ran
// over the ten minutes a file may take.
process.env.WALK_KINDS = 'card';
process.env.WALK_PART = '2/2';
await import('./lib/paid-walk-kit.mjs');
