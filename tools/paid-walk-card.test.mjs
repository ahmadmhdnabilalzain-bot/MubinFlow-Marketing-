// The paid walk's card command, in a file of its own: the three in one ran
// over the ten minutes a file may take.
process.env.WALK_KINDS = 'card';
await import('./lib/paid-walk-kit.mjs');
