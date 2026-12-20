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

const wax = () => mat(P.paper, 0, 0.6);
const tag = (m) => mesh(box(0.045, 0.02, 0.0008, 0.0003, 1), m);

function lipstick() {
  const bullet = lathe(
    [[0, 0], [0.0085, 0], [0.0085, 0.02], [0.0048, 0.033], [0, 0.034]],
    40,
  );
  const case_ = mesh(cyl(0.011, 0.011, 0.05, 40), gold(), [0, 0.07, 0]);
  const lip = mesh(bullet, mat(N.coral, 0, 0.35), [0, 0.095, 0]);
  return group(plinth(0.045, 0.05, stone()), case_, lip);
}

function candle() {
  const jar = mesh(
    lathe([[0.04, 0], [0.043, 0.004], [0.043, 0.07], [0.04, 0.072]], 48),
    glass(N.cream),
    [0, 0.1, 0],
  );
  const fill = mesh(cyl(0.039, 0.039, 0.058, 48), wax(), [0, 0.13, 0]);
  const wick = mesh(cyl(0.0012, 0.0012, 0.012, 8), mat(P.ink), [0, 0.165, 0]);
  const flame = lathe([[0, 0], [0.0035, 0.004], [0.002, 0.012], [0, 0.017]]);
  const lit = mesh(flame, mat(P.mark, 0, 0.4, { emit: P.mark, emitK: 1 }), [
    0, 0.169, 0,
  ]);
  return group(plinth(0.1, 0.055, stone()), jar, fill, wick, lit);
}

function attar() {
  const body = lathe(
    [[0, 0], [0.03, 0.004], [0.036, 0.03], [0.026, 0.062], [0.01, 0.078],
      [0.008, 0.092]],
    48,
  );
  const glassM = glass(N.coral);
  const neck = mesh(cyl(0.011, 0.011, 0.008, 32), gold(), [0, 0.2, 0]);
  const stop = mesh(sph(0.014), gold(), [0, 0.222, 0]);
  return group(
    plinth(0.1, 0.05, mat(P.ink2, 0, 0.4, { tex: 'grain' })),
    mesh(body, glassM, [0, 0.1, 0]),
    neck,
    stop,
  );
}

function shopBag() {
  const paper = mat(P.paper, 0, 0.7, { tex: 'grain' });
  const body = mesh(box(0.1, 0.13, 0.05, 0.002, 2), paper, [0, 0.165, 0]);
  const band = mesh(box(0.1, 0.012, 0.0505, 0.001, 1), gold(), [0, 0.2, 0]);
  const handle = (z) => mesh(
    tube([[-0.025, 0.23, z], [-0.02, 0.27, z], [0.02, 0.27, z],
      [0.025, 0.23, z]], 0.0012, 32),
    mat(P.ink, 0, 0.6),
  );
  return group(plinth(0.1, 0.07, stone(), true), body, band, handle(0.026),
    handle(-0.026));
}

function coffeeBag() {
  const foil = mat(P.ink2, 0.6, 0.35, { tex: 'brushed' });
  const bag = mesh(box(0.09, 0.14, 0.04, 0.012, 3), foil, [0, 0.17, 0]);
  const fold = mesh(box(0.092, 0.012, 0.012, 0.002, 1), gold(), [0, 0.248, 0]);
  const label = tag(mat(P.paper, 0, 0.6));
  label.position.set(0, 0.17, 0.0205);
  return group(plinth(0.1, 0.06, stone()), bag, fold, label);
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
  asItem('lipstick-plinth', 'Lipstick on plinth', 'product',
    ['lipstick', 'beauty'], lipstick),
  asItem('candle-jar-plinth', 'Lit candle in a jar on plinth', 'product',
    ['candle', 'home'], candle),
  asItem('attar-bottle-plinth', 'Attar bottle on plinth', 'product',
    ['attar', 'gift'], attar),
  asItem('shopping-bag-plinth', 'Paper shopping bag on plinth', 'product',
    ['bag', 'retail'], shopBag),
  asItem('coffee-bag-plinth', 'Coffee bag on plinth', 'product',
    ['coffee', 'retail'], coffeeBag),
];
