import {
  BoxGeometry, Group, Mesh, MeshStandardMaterial,
} from "three";

export interface BlockOptions {
  floors?: number;
  bays?: number;
}

/**
 * A tower block with a fin on every bay. Fins share one geometry and one
 * material, so the optimiser can turn them into a single instanced draw.
 */
export function makeBlock(o: BlockOptions = {}): Group {
  const floors = o.floors ?? 8, bays = o.bays ?? 10;
  const w = bays * 0.6, h = floors * 0.9, d = 4;
  const g = new Group();
  g.name = "block";
  const concrete = new MeshStandardMaterial({
    name: "concrete", color: 0xb9b6ae, roughness: 0.92,
  });
  const glass = new MeshStandardMaterial({
    name: "curtain", color: 0x35506a, metalness: 0.6, roughness: 0.15,
  });
  const core = new Mesh(new BoxGeometry(w, h, d), glass);
  core.name = "curtain-wall";
  core.position.y = h / 2;
  g.add(core);
  const plinth = new Mesh(new BoxGeometry(w + 1, 0.4, d + 1), concrete);
  plinth.name = "plinth";
  plinth.position.y = 0.2;
  g.add(plinth);
  const fin = new BoxGeometry(0.08, h, 0.5);
  for (let i = 0; i <= bays; i++) {
    const m = new Mesh(fin, concrete);
    m.name = `fin-${i}`;
    m.position.set(-w / 2 + i * (w / bays), h / 2, d / 2 + 0.2);
    g.add(m);
  }
  return g;
}
