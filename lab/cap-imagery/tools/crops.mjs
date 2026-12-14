// Composed crops of the real screens, emitted responsive: node tools/crops.mjs
import sharp from 'sharp';
import { emit } from './lib/io.mjs';

const SRC = 'assets/src/dashboard-desktop.jpg';
const CROPS = {
  'crop-kpi': { left: 1297, top: 226, width: 744, height: 262 },
  'crop-chart': { left: 523, top: 518, width: 2290, height: 452 },
  'crop-table': { left: 523, top: 1010, width: 2290, height: 470 },
};
for (const [name, c] of Object.entries(CROPS)) {
  const img = sharp(SRC).extract(c).png();
  const r = await emit(img, 'public/out', name, name === 'crop-kpi' ? [744] : [720, 1440]);
  console.log(name, r.files.length, 'files');
}
const ph = sharp('assets/src/dashboard-phone.jpg')
  .extract({ left: 0, top: 120, width: 1170, height: 1000 }).png();
await emit(ph, 'public/out', 'crop-phone', [585, 1170]);
