// Test fixture (5bb): an order whose design chose live 3D and a site that
// carries it, with the plan the build step writes. Stand-in only.
import fs from 'node:fs';
import path from 'node:path';
import { writePlan } from './rich-media-record.mjs';

export const LIVE_RICH = { routes: [{ kind: 'live-3d',
  why: 'the product is a shape the visitor turns' }],
references: ['https://example.com/'] };

/** Files the design on the order file and the scene and plan in `site`. */
export function addLive3d(orderFile, site) {
  const order = JSON.parse(fs.readFileSync(orderFile, 'utf8'));
  order.records.push({ artifact: 'website-design', kind: 'make',
    role: 'web-designer', richMedia: LIVE_RICH });
  fs.writeFileSync(orderFile, JSON.stringify(order));
  fs.writeFileSync(path.join(site, 'js', 'scene.js'),
    "document.querySelector('canvas')?.getContext('webgl2');\n"
    + "loader.load('product.glb');\n");
  fs.writeFileSync(path.join(site, 'product.glb'), 'a supplied model');
  writePlan(order, site);
}
