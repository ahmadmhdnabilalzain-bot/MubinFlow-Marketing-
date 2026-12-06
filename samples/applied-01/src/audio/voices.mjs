import {SR, make, mtof, noiseGen, lp, hp, bp, expo, atk} from './dsp.mjs';

// Karplus-Strong plucked string.
export function pluck(midi, dur, bright = 0.5) {
  const f = mtof(midi);
  const len = Math.round(SR / f);
  const ring = new Float32Array(len);
  const nz = noiseGen(midi * 7);
  const damp = lp(1500 + bright * 6000);
  for (let i = 0; i < len; i++) ring[i] = damp(nz());
  const decay = 0.9985 + bright * 0.0008;
  return make(dur, (t, i) => {
    const k = i % len;
    const v = ring[k];
    ring[k] = 0.5 * (v + ring[(k + 1) % len]) * decay;
    return v * atk(t, 0.002);
  });
}

// Soft detuned saw pad, low-passed, with a slow swell.
export function pad(midis, dur, cut = 1400, swell = 0.6) {
  const f = lp(cut);
  return make(dur, (t) => {
    let s = 0;
    for (const m of midis) {
      const fr = mtof(m);
      for (const d of [-0.004, 0.004]) {
        const ph = (t * fr * (1 + d)) % 1;
        s += (ph * 2 - 1) * 0.12;
      }
    }
    return f(s) * atk(t, swell) * Math.min(1, (dur - t) / 0.4);
  });
}

export function kick(vol = 1) {
  let ph = 0;
  return make(0.4, (t) => {
    ph += 2 * Math.PI * (48 + 110 * expo(t, 0.03)) / SR;
    return Math.sin(ph) * expo(t, 0.11) * vol * atk(t, 0.002);
  });
}

export function bass(midi, dur) {
  const f = mtof(midi);
  const filt = lp(420);
  return make(dur, (t) => {
    const saw = ((t * f) % 1) * 2 - 1;
    const v = filt(saw * 0.6 + Math.sin(2 * Math.PI * f * t) * 0.7);
    return v * atk(t, 0.004) * Math.min(1, (dur - t) / 0.03);
  });
}

export function hat(open = false, vol = 1) {
  const nz = noiseGen(3 + (open ? 1 : 0));
  const f = hp(7000);
  return make(open ? 0.18 : 0.05, (t) =>
    f(nz()) * expo(t, open ? 0.07 : 0.012) * vol);
}

export function clap(vol = 1) {
  const nz = noiseGen(11);
  const f = bp(1500, 1.2);
  return make(0.25, (t) => {
    const burst = expo(t % 0.011, 0.004) * (t < 0.033 ? 1 : 0);
    return f(nz()) * (burst * 0.8 + expo(t, 0.07)) * vol;
  });
}

export function tom(midi, vol = 1) {
  let ph = 0;
  return make(0.22, (t) => {
    ph += 2 * Math.PI * mtof(midi) * (1 + 0.5 * expo(t, 0.02)) / SR;
    return Math.sin(ph) * expo(t, 0.07) * vol;
  });
}

export function riser(dur, vol = 1) {
  const nz = noiseGen(21);
  return make(dur, (t) => {
    const fc = 400 + 6000 * (t / dur) ** 2;
    return lp(fc)(nz()) * (t / dur) ** 1.5 * vol;
  });
}
