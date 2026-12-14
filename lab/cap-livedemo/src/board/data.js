// Sample schedule. Invented posts for a made-up business.
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday',
  'Friday', 'Saturday', 'Sunday'];

export const CHANNELS = {
  ig: { name: 'Instagram', color: 'var(--c1)' },
  tt: { name: 'TikTok', color: 'var(--c2)' },
  li: { name: 'LinkedIn', color: 'var(--c3)' },
  fb: { name: 'Facebook', color: 'var(--c4)' },
};

export const CARDS = {
  a: { title: 'Ramadan menu teaser reel', ch: 'tt', time: '18:30' },
  b: { title: 'Team story: meet the chef', ch: 'ig', time: '12:00' },
  c: { title: 'Hiring: front of house', ch: 'li', time: '09:00' },
  d: { title: 'Weekend brunch carousel', ch: 'ig', time: '17:00' },
  e: { title: 'Customer quote of the week', ch: 'fb', time: '11:00' },
  f: { title: 'Behind the counter, 15s clip', ch: 'tt', time: '19:00' },
  g: { title: 'New location announcement', ch: 'li', time: '10:00' },
  h: { title: 'Poll: pick the next flavour', ch: 'ig', time: '20:00' },
  i: { title: 'Sunday recap photo dump', ch: 'fb', time: '16:00' },
};

/** Starting layout: ids per day, top to bottom. */
export const START = [
  ['c', 'e'], ['a'], ['g', 'b'], ['f'], ['d', 'h'], [], ['i'],
];
