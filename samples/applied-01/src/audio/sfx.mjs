import {SR, buffer, put, make, mtof, noiseGen, lp, bp, expo, atk}
  from './dsp.mjs';

// One crack of a roasting bean: a dry pop with a woody ring.
function crack(pitch) {
  const nz = noiseGen(5);
  const f = bp(1700 * pitch, 2.5);
  let ph = 0;
  return make(0.25, (t) => {
    ph += 2 * Math.PI * 880 * pitch / SR;
    const pop = f(nz()) * expo(t, 0.018) * 5;
    return pop + Math.sin(ph) * expo(t, 0.05) * 0.35;
  });
}

function thud(vol, base = 90) {
  const nz = noiseGen(9);
  const f = lp(700);
  let ph = 0;
  return make(0.4, (t) => {
    ph += 2 * Math.PI * (base * 0.6 + base * 0.4 * expo(t, 0.05)) / SR;
    return (Math.sin(ph) * expo(t, 0.09) + f(nz()) * expo(t, 0.02) * 0.6)
      * vol * atk(t, 0.001);
  });
}

function knock() {
  const nz = noiseGen(13);
  const f = bp(2200, 3);
  const w = bp(330, 8);
  let ph = 0;
  return make(0.3, (t) => {
    ph += 2 * Math.PI * (110 + 90 * expo(t, 0.02)) / SR;
    const n = nz();
    return Math.sin(ph) * expo(t, 0.06) * 0.9 + f(n) * expo(t, 0.008) * 2
      + w(n) * expo(t, 0.09) * 3;
  });
}

function slam() {
  const nz = noiseGen(17);
  const f = lp(2600);
  let ph = 0;
  return make(1.2, (t) => {
    ph += 2 * Math.PI * (45 + 80 * expo(t, 0.05)) / SR;
    const ring = (Math.sin(2 * Math.PI * 1560 * t)
      + 0.6 * Math.sin(2 * Math.PI * 2430 * t)) * expo(t, 0.35) * 0.05;
    return Math.sin(ph) * expo(t, 0.22) + f(nz()) * expo(t, 0.05) * 0.7
      + ring;
  });
}

// Spot effects only: the pair of cracks, box and knocks, the stamp slam.
// Times in seconds follow the title sheet and 06-edit-list.
export function sfxTrack(seconds) {
  const b = buffer(seconds);
  put(b, 3.5, crack(1.0), 0.8, -0.1);
  put(b, 3.65, crack(1.28), 0.8, 0.1);
  put(b, 9.533, thud(1.0, 80), 0.9, 0);
  put(b, 10.0, knock(), 0.8, -0.05);
  put(b, 10.333, knock(), 0.7, 0.05);
  put(b, 12.0, slam(), 1.0, 0);
  return b;
}
export {mtof};
