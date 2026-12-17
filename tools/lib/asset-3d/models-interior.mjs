// Interior props.
import { mat, mesh, cyl, sph, lathe, group, asItem } from './shapes.mjs';
import { MARKETING_PALETTE as P, MARKETING_NATURALS as N } from './palette.mjs';

const brass = () => mat(P.mark, 1, 0.3, { tex: 'brushed' });
const wood = () => mat(N.wood, 0, 0.7, { tex: 'grain' });

function floorLamp() {
  const base = mesh(
    cyl(0.12, 0.14, 0.03, 40),
    mat(P.ink, 0.7, 0.35),
    [0, 0.015, 0],
  );
  const pole = mesh(cyl(0.012, 0.012, 1.4, 20), brass(), [0, 0.72, 0]);
  const shade = mesh(
    lathe(
      [
        [0.1, 0],
        [0.18, 0.22],
        [0.172, 0.22],
        [0.094, 0.004],
      ],
      48,
    ),
    mat(P.paper, 0, 0.8, { double: true, emit: P.mark, emitK: 0.35 }),
    [0, 1.3, 0],
  );
  return group(base, pole, shade);
}

function stool() {
  const seat = mesh(
    cyl(0.2, 0.2, 0.06, 40),
    mat(P.ink2, 0, 0.9, { tex: 'weave' }),
    [0, 0.56, 0],
  );
  const g = group(seat);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.78;
    const leg = mesh(
      cyl(0.015, 0.011, 0.55, 12),
      wood(),
      [Math.cos(a) * 0.15, 0.275, Math.sin(a) * 0.15],
      [Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12],
    );
    g.add(leg);
  }
  return g;
}

function plant() {
  const pot = mesh(
    lathe([
      [0, 0],
      [0.09, 0],
      [0.12, 0.2],
      [0.115, 0.2],
      [0.085, 0.01],
      [0, 0.01],
    ]),
    mat(N.dune, 0, 0.7, { tex: 'grain' }),
  );
  const soil = mesh(cyl(0.114, 0.114, 0.01), mat(P.ink, 0, 1), [0, 0.185, 0]);
  const g = group(pot, soil);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const leaf = mesh(sph(0.07, 14), mat(N.leaf, 0, 0.55), [
      Math.cos(a) * 0.1,
      0.38 + (i % 3) * 0.07,
      Math.sin(a) * 0.1,
    ]);
    leaf.scale.set(0.5, 1.8, 0.14);
    leaf.rotation.set(Math.sin(a) * 0.5, -a, -Math.cos(a) * 0.5);
    g.add(leaf);
  }
  return g;
}

function pendants() {
  const g = group();
  [
    [-0.2, 0.9],
    [0, 0.6],
    [0.22, 1.1],
  ].forEach(([x, h]) => {
    const wire = mesh(cyl(0.003, 0.003, 1.8 - h, 6), mat(P.ink, 0, 0.5), [
      x,
      h + (1.8 - h) / 2,
      0,
    ]);
    const shade = mesh(
      lathe(
        [
          [0, 0],
          [0.09, 0],
          [0.12, 0.04],
          [0.04, 0.12],
          [0.01, 0.14],
        ],
        40,
      ),
      brass(),
      [x, h, 0],
      [Math.PI, 0, 0],
    );
    shade.position.y = h + 0.14;
    const bulb = mesh(
      sph(0.04, 16),
      mat(P.paper, 0, 0.3, { emit: P.mark, emitK: 1.2 }),
      [x, h + 0.02, 0],
    );
    g.add(wire, shade, bulb);
  });
  return g;
}

export const MODELS_INTERIOR = [
  asItem(
    'floor-lamp',
    'Brass floor lamp',
    'interior',
    ['lighting', 'home'],
    floorLamp,
  ),
  asItem(
    'woven-stool',
    'Woven seat stool',
    'interior',
    ['furniture', 'home'],
    stool,
  ),
  asItem('potted-plant', 'Potted plant', 'interior', ['plant', 'home'], plant),
  asItem(
    'pendant-cluster',
    'Pendant light cluster',
    'interior',
    ['lighting', 'home'],
    pendants,
  ),
];
