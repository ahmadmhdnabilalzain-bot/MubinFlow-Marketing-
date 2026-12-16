// The designs: one per meaning, in a neutral pack. Pitches sit on a
// major pentatonic scale (C, D, E, G, A) so any two sounds agree.
import type { Design, Noise, Tone } from './voice';

const tone = (hz: number, at: number, tau: number, gain: number,
  more: Partial<Tone> = {}): Tone =>
  ({ k: 'tone', hz, at, tau, gain, ...more });
const air = (lo: number, at: number, tau: number, gain: number,
  more: Partial<Noise> = {}): Noise =>
  ({ k: 'noise', lo, q: 1.2, at, tau, gain, ...more });

export const DESIGNS = {
  tap: { len: 0.14, sync: 0.002, layers: [
    tone(1200, 0, 0.03, 1, { to: 700, span: 0.02 }),
    air(3000, 0, 0.004, 0.3)] },
  toggle: { len: 0.2, sync: 0.06, layers: [
    tone(700, 0, 0.02, 0.6), tone(1047, 0.06, 0.04, 1)] },
  select: { len: 0.2, sync: 0.002, layers: [
    tone(523, 0, 0.05, 1, { to: 784, span: 0.03 })] },
  hover: { len: 0.1, sync: 0.002, layers: [tone(1760, 0, 0.015, 0.5)] },
  swipe: { len: 0.4, sync: 0.14, layers: [
    air(500, 0.02, 0.06, 1, { hi: 3500, swell: 0.12, q: 0.9 })] },
  whoosh: { len: 0.9, sync: 0.4, layers: [
    air(260, 0.05, 0.18, 1, { hi: 2800, swell: 0.35, q: 0.9 })] },
  reveal: { len: 1.6, sync: 1.15, layers: [
    air(180, 0.05, 0.05, 0.8, { hi: 6500, swell: 1.1, q: 1.1 }),
    tone(220, 0.05, 0.05, 0.5, { to: 1320, span: 0.5, swell: 1.1 })] },
  success: { len: 0.8, sync: 0.12, layers: [
    tone(784, 0, 0.1, 0.5), tone(1175, 0.12, 0.3, 1)] },
  error: { len: 0.6, sync: 0.15, layers: [
    tone(247, 0, 0.1, 0.6), tone(196, 0.15, 0.2, 1)] },
  alert: { len: 0.7, sync: 0.002, layers: [
    tone(988, 0, 0.08, 1), tone(988, 0.22, 0.1, 0.7)] },
  notify: { len: 0.6, sync: 0.09, layers: [
    tone(1319, 0, 0.06, 0.5), tone(1760, 0.09, 0.2, 1)] },
  pop: { len: 0.25, sync: 0.002, layers: [
    tone(300, 0, 0.06, 1, { to: 700, span: 0.03 })] },
  dismiss: { len: 0.3, sync: 0.002, layers: [
    tone(800, 0, 0.06, 1, { to: 300, span: 0.06 })] },
  send: { len: 0.45, sync: 0.07, layers: [
    air(800, 0, 0.08, 0.6, { hi: 4000, swell: 0.06 }),
    tone(600, 0.05, 0.12, 1, { to: 1200, span: 0.06 })] },
  count: { len: 0.1, sync: 0.002, layers: [tone(1568, 0, 0.012, 1)] },
  type: { len: 0.09, sync: 0.002, layers: [
    air(2500, 0, 0.006, 1, { q: 1.5 }), tone(1900, 0, 0.008, 0.4)] },
  impact: { len: 1, sync: 0.002, layers: [
    tone(150, 0, 0.35, 1, { to: 46, span: 0.04 }),
    air(400, 0, 0.02, 0.5, { q: 0.7 })] },
  logo: { len: 1.8, sync: 0.6, layers: [
    tone(523, 0, 0.3, 0.3), tone(659, 0.15, 0.3, 0.3),
    tone(784, 0.3, 0.3, 0.35), tone(1047, 0.6, 0.6, 1)] },
  celebrate: { len: 1.5, sync: 0.2, layers: [
    tone(1047, 0, 0.1, 0.35), tone(1319, 0.07, 0.1, 0.4),
    tone(1568, 0.14, 0.1, 0.45), tone(2093, 0.2, 0.5, 1),
    air(6000, 0.2, 0.3, 0.2, { q: 0.6 })] },
  progress: { len: 0.3, sync: 0.002, layers: [
    tone(880, 0, 0.07, 1, { to: 1100, span: 0.1 })] },
} satisfies Record<string, Design>;

export type Meaning = keyof typeof DESIGNS;
