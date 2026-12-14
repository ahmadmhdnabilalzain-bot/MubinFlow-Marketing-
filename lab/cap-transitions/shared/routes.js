// One table drives the world, the nav, the titles and the generator.
// `station` is where in the 3D world the camera flies to. Neutral demo
// content: a fictional studio in Dubai.
export const ROUTES = [
  {
    key: 'home', slug: '', title: 'Home', label: 'Studio', no: '01',
    bg: '#d8ccb5', station: 0,
    h1: 'Held in one scene',
    lede: 'One canvas, one sound bed, three pages. Change page and the '
      + 'camera travels to the next room of the same world.',
  },
  {
    key: 'work', slug: 'work', title: 'Work', label: 'Work', no: '02',
    bg: '#cdb392', station: 1, tall: true,
    h1: 'Work',
    lede: 'Three demo projects, set as an index. The world behind '
      + 'does not reload between them.',
  },
  {
    key: 'contact', slug: 'contact', title: 'Contact', label: 'Contact',
    no: '03', bg: '#bfc3b1', station: 2,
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
