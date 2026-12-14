// Sample schedule. Invented posts for a made-up business.
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday',
  'Friday', 'Saturday', 'Sunday'];

export const CHANNELS = {
  ig: { name: 'Instagram', mark: 'IG', color: 'var(--c1)' },
  tt: { name: 'TikTok', mark: 'TT', color: 'var(--c2)' },
  li: { name: 'LinkedIn', mark: 'in', color: 'var(--c3)' },
  fb: { name: 'Facebook', mark: 'f', color: 'var(--c4)' },
};

export const CARDS = {
  a: { title: 'Ramadan menu teaser reel', ch: 'tt', time: '18:30',
    s: 'approved', fmt: 'Reel', who: 'RK' },
  b: { title: 'Team story: meet the chef', ch: 'ig', time: '12:00',
    s: 'review', fmt: 'Story', who: 'LM' },
  c: { title: 'Hiring: front of house', ch: 'li', time: '09:00',
    s: 'draft', fmt: 'Post', who: 'SA' },
  d: { title: 'Weekend brunch carousel', ch: 'ig', time: '17:00',
    s: 'approved', fmt: 'Carousel', who: 'LM' },
  e: { title: 'Customer quote of the week', ch: 'fb', time: '11:00',
    s: 'draft', fmt: 'Post', who: 'RK' },
  f: { title: 'Behind the counter, 15s clip', ch: 'tt', time: '19:00',
    s: 'review', fmt: 'Reel', who: 'SA' },
  g: { title: 'New location announcement', ch: 'li', time: '10:00',
    s: 'approved', fmt: 'Post', who: 'RK' },
  h: { title: 'Poll: pick the next flavour', ch: 'ig', time: '20:00',
    s: 'draft', fmt: 'Poll', who: 'LM' },
  i: { title: 'Sunday recap photo dump', ch: 'fb', time: '16:00',
    s: 'approved', fmt: 'Album', who: 'SA' },
};

/** Starting layout: ids per day, top to bottom. */
export const START = [
  ['c', 'e'], ['a'], ['g', 'b'], ['f'], ['d', 'h'], [], ['i'],
];
