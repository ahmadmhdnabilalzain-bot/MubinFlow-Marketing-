// Build the noon (ن) from its real outline: extruded, with bevels.
import { ShapePath, ExtrudeGeometry } from 'three';
import noon from './noon.json';

function outline() {
  const sp = new ShapePath();
  for (const c of noon.commands) {
    if (c.type === 'M') sp.moveTo(c.x, -c.y);
    else if (c.type === 'L') sp.lineTo(c.x, -c.y);
    else if (c.type === 'Q') sp.quadraticCurveTo(c.x1, -c.y1, c.x, -c.y);
    else if (c.type === 'C') {
      sp.bezierCurveTo(c.x1, -c.y1, c.x2, -c.y2, c.x, -c.y);
    }
  }
  return sp;
}

// Returns a geometry about one unit tall, centred on the origin.
export function makeNoonGeometry() {
  const shapes = outline().toShapes(false);
  const geo = new ExtrudeGeometry(shapes, {
    depth: 70, bevelEnabled: true, bevelThickness: 34, bevelSize: 26,
    bevelSegments: 10, curveSegments: 28,
  });
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  geo.translate(-(bb.max.x + bb.min.x) / 2, -(bb.max.y + bb.min.y) / 2,
    -(bb.max.z + bb.min.z) / 2);
  geo.scale(1 / (bb.max.y - bb.min.y), 1 / (bb.max.y - bb.min.y),
    1 / (bb.max.y - bb.min.y));
  return geo;
}
