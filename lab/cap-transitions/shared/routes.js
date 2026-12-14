// One table drives the scene, the nav, the titles and the generator.
// Neutral demo content: a fictional studio in Dubai.
export const ROUTES = [
  {
    key: 'home', slug: '', title: 'Home', label: 'Studio',
    palette: ['#2f4bff', '#e9ecff', '#14161c'], cam: [0, 0.4, 9],
    h1: 'Motion that never restarts',
    lede: 'One canvas, one sound bed, three pages. Navigate and watch '
      + 'the scene carry on: the clock below never resets.',
  },
  {
    key: 'work', slug: 'work', title: 'Work', label: 'Work', tall: true,
    palette: ['#ff5a36', '#ffe7d6', '#1a1412'], cam: [3.2, 1.4, 7.4],
    h1: 'Selected work',
    lede: 'Three demo projects, shown as shapes. The banner above '
      + 'morphs from the card you left behind.',
  },
  {
    key: 'contact', slug: 'contact', title: 'Contact', label: 'Contact',
    palette: ['#18c29c', '#dcfff4', '#0f1a17'], cam: [-3.4, -0.6, 7.8],
    h1: 'Say hello',
    lede: 'Office hours run Sunday to Thursday, 9:00 to 18:00, '
      + 'Gulf Standard Time.',
  },
];

export const BRAND = 'Atelier Demo';

export function routeForPath(pathname) {
  const clean = pathname.replace(/\/+$/, '').replace(/\.html$/, '');
  const hit = ROUTES.find((r) => r.slug && clean.endsWith(`/${r.slug}`));
  return hit ?? ROUTES[0];
}
