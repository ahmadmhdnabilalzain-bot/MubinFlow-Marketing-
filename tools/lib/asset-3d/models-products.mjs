// Products on plinths.
import {
  mat,
  mesh,
  box,
  cyl,
  sph,
  torus,
  lathe,
  tube,
  group,
  plinth,
  asItem,
} from './shapes.mjs';
import { MARKETING_PALETTE as P, MARKETING_NATURALS as N } from './palette.mjs';

const stone = () => mat(P.paper, 0, 0.55);
const gold = () => mat(P.mark, 1, 0.28, { tex: 'brushed' });
const glass = (c = P.onInk2) => mat(c, 0.1, 0.05, { alpha: 0.55 });

function perfume() {
  const body = mesh(box(0.07, 0.1, 0.045, 0.01, 3), glass(N.sea), [0, 0.1, 0]);
  const liquid = mesh(
    box(0.06, 0.07, 0.036, 0.008, 2),
    mat(N.sea, 0, 0.3),
    [0, 0.09, 0],
  );
  const neck = mesh(cyl(0.012, 0.012, 0.02), gold(), [0, 0.16, 0]);
  const cap = mesh(box(0.04, 0.045, 0.03, 0.008, 3), gold(), [0, 0.19, 0]);
  return group(plinth(0.05, 0.1, stone()), body, liquid, neck, cap);
}

function jar() {
  const pot = mesh(
    cyl(0.05, 0.05, 0.06, 48),
    mat(P.paper, 0, 0.35),
    [0, 0.085, 0],
  );
  const lid = mesh(cyl(0.052, 0.052, 0.025, 48), gold(), [0, 0.1275, 0]);
  const knob = mesh(sph(0.012), gold(), [0, 0.145, 0]);
  return group(
    plinth(0.055, 0.1, mat(P.ink2, 0, 0.5, { tex: 'grain' })),
    pot,
    lid,
    knob,
  );
}

function watch() {
  const strap = mat(P.ink, 0, 0.7, { tex: 'weave' });
  const face = mesh(
    cyl(0.032, 0.032, 0.014, 48),
    gold(),
    [0, 0.07, 0],
    [Math.PI / 2, 0, 0],
  );
  const dial = mesh(
    cyl(0.027, 0.027, 0.003, 48),
    mat(P.ink, 0, 0.3),
    [0, 0.07, 0.0085],
    [Math.PI / 2, 0, 0],
  );
  const band = mesh(
    torus(0.043, 0.008, 48),
    strap,
    [0, 0.07, 0],
    [0, Math.PI / 2, 0],
  );
  band.scale.set(1, 1, 0.4);
  const hands = mesh(
    box(0.003, 0.022, 0.002, 0.0008),
    gold(),
    [0, 0.078, 0.011],
  );
  return group(plinth(0.04, 0.08, stone()), face, dial, band, hands);
}

function giftBox() {
  const bx = mesh(
    box(0.14, 0.09, 0.14, 0.004),
    mat(P.ink, 0, 0.5, { tex: 'grain' }),
    [0, 0.115, 0],
  );
  const lid = mesh(
    box(0.15, 0.03, 0.15, 0.004),
    mat(P.ink2, 0, 0.5),
    [0, 0.175, 0],
  );
  const rib = mat(P.mark, 0.8, 0.35);
  const r1 = mesh(box(0.025, 0.125, 0.152, 0.002), rib, [0, 0.13, 0]);
  const r2 = mesh(box(0.152, 0.125, 0.025, 0.002), rib, [0, 0.13, 0]);
  const bow = (s) =>
    mesh(
      torus(0.022, 0.006, 24, 10),
      rib,
      [s * 0.022, 0.2, 0],
      [0, s * 0.5, 0],
    );
  return group(
    plinth(0.05, 0.12, stone(), true),
    bx,
    lid,
    r1,
    r2,
    bow(1),
    bow(-1),
  );
}

function mabkhara() {
  const prof = [
    [0, 0],
    [0.05, 0],
    [0.055, 0.01],
    [0.03, 0.03],
    [0.025, 0.06],
    [0.06, 0.09],
    [0.065, 0.12],
    [0.055, 0.12],
    [0, 0.1],
  ];
  const burner = mesh(
    lathe(prof),
    mat(N.dune, 0.6, 0.4, { tex: 'brushed' }),
    [0, 0.05, 0],
  );
  const coal = mesh(
    cyl(0.045, 0.045, 0.01),
    mat(P.ink, 0, 0.9, { emit: N.coral, emitK: 0.4 }),
    [0, 0.158, 0],
  );
  const wisp = mesh(
    tube(
      [
        [0, 0.17, 0],
        [0.012, 0.21, 0.004],
        [-0.01, 0.25, -0.004],
        [0.008, 0.29, 0.002],
      ],
      0.003,
      24,
    ),
    mat(P.onInk2, 0, 0.9, { alpha: 0.4 }),
  );
  return group(plinth(0.05, 0.11, stone()), burner, coal, wisp);
}

function dropper() {
  const bottle = mesh(
    lathe([
      [0, 0],
      [0.026, 0],
      [0.028, 0.012],
      [0.028, 0.07],
      [0.014, 0.085],
      [0.014, 0.095],
      [0, 0.095],
    ]),
    glass(N.leaf),
    [0, 0.05, 0],
  );
  const bulb = mesh(
    lathe([
      [0, 0],
      [0.012, 0],
      [0.014, 0.01],
      [0.01, 0.035],
      [0.004, 0.045],
      [0, 0.046],
    ]),
    mat(P.ink, 0, 0.6),
    [0, 0.158, 0],
  );
  const collar = mesh(cyl(0.017, 0.017, 0.022), gold(), [0, 0.15, 0]);
  return group(
    plinth(0.05, 0.09, mat(P.ink2, 0, 0.45, { tex: 'grain' })),
    bottle,
    collar,
    bulb,
  );
}

export const MODELS_PRODUCTS = [
  asItem(
    'perfume-plinth',
    'Perfume bottle on plinth',
    'product',
    ['perfume', 'luxury'],
    perfume,
  ),
  asItem(
    'cosmetic-jar-plinth',
    'Cosmetic jar on plinth',
    'product',
    ['beauty', 'skincare'],
    jar,
  ),
  asItem(
    'watch-plinth',
    'Wristwatch on plinth',
    'product',
    ['watch', 'luxury'],
    watch,
  ),
  asItem(
    'gift-box-plinth',
    'Gift box with ribbon on plinth',
    'product',
    ['gift', 'retail'],
    giftBox,
  ),
  asItem(
    'mabkhara-plinth',
    'Incense burner on plinth',
    'product',
    ['incense', 'gift'],
    mabkhara,
  ),
  asItem(
    'serum-dropper-plinth',
    'Serum dropper bottle on plinth',
    'product',
    ['beauty', 'serum'],
    dropper,
  ),
];
