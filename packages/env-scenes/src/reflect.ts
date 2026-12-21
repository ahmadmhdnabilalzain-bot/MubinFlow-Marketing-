// What a glossy or metal finish reflects: a small room of its own, a
// gradient sky with two softbox panels, baked once into an environment
// map. The room is a box, lit from above. Without it chrome and lacquer
// would only show the lights.
import type * as ThreeNs from "three";
import type { Lighting, Three } from "./types";

/** The reflection room as a scene (also used by tests, no renderer). */
export function reflectionRoom(T: Three, l: Lighting): ThreeNs.Scene {
  const room = new T.Scene();
  const g = new T.BoxGeometry(100, 100, 100, 8, 8, 8);
  const p = g.attributes["position"]!, col = new Float32Array(p.count * 3);
  const z = new T.Color(l.zenith), h = new T.Color(l.horizon);
  for (let i = 0; i < p.count; i++)
    new T.Color().lerpColors(h, z, Math.max(0, p.getY(i) / 50))
      .toArray(col, i * 3);
  g.setAttribute("color", new T.BufferAttribute(col, 3));
  room.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true,
    side: T.BackSide })));
  for (const [x, y, w] of [[-30, 20, 14], [32, 12, 9]] as const) {
    const m = new T.Mesh(new T.PlaneGeometry(w, w * 1.6),
      new T.MeshBasicMaterial({ color: l.sunColour, side: T.DoubleSide }));
    m.position.set(x, y, 10);
    m.lookAt(0, 0, 0);
    room.add(m);
  }
  return room;
}

export function environmentMap(T: Three, gl: ThreeNs.WebGLRenderer,
  l: Lighting): ThreeNs.Texture {
  const pm = new T.PMREMGenerator(gl);
  const tex = pm.fromScene(reflectionRoom(T, l), 0.02).texture;
  pm.dispose();
  return tex;
}
