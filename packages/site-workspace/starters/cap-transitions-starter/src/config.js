// Everything a project edits lives here: pages, colours, and which
// model stands at which station of the world.
import { Vector3 } from 'three';

export const BRAND = 'Studio Name';

export const ROUTES = [
  { key: 'home', slug: '', title: 'Home', label: 'Studio', bg: '#d8ccb5',
    station: 0 },
  { key: 'work', slug: 'work', title: 'Work', label: 'Work', bg: '#cdb392',
    station: 1 },
  { key: 'contact', slug: 'contact', title: 'Contact', label: 'Contact',
    bg: '#bfc3b1', station: 2 },
];

/** `model` is a folder in public/models holding <model>.gltf. Leave it
 *  null for an empty station until the real object is placed. */
export const STATIONS = [
  { at: new Vector3(0, 0, 0), model: null, height: 2.2 },
  { at: new Vector3(12, 0, -7), model: null, height: 2.2 },
  { at: new Vector3(-10, 0, -12), model: null, height: 2.2 },
];

export function routeForPath(pathname) {
  const clean = pathname.replace(/\/+$/, '').replace(/\.html$/, '');
  return ROUTES.find((r) => r.slug && clean.endsWith(`/${r.slug}`))
    ?? ROUTES[0];
}
