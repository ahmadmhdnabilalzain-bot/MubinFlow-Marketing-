// The paid walk's site command, in a file of its own: the three in one ran
// over the ten minutes a file may take.
process.env.WALK_KINDS = 'site';
await import('./lib/paid-walk-kit.mjs');
