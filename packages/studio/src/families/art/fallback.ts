// The direction code falls back to when the seat's cannot be used, so a
// film is still made with nobody stepping in.
import type { Direction, Member, Script, ActName } from './types';
import { ACTS } from './types';
import { floorsOf } from './direction';
import { contrast, luminance } from './colour';

const CAST: Member[] = [
  { shape: 'sheet', face: 'serif', colour: '#ff6f4d', manner: 'formal' },
  { shape: 'disc', face: 'round', colour: '#2fd3b0', manner: 'bouncy' },
  { shape: 'block', face: 'condensed', colour: '#8b7dff', manner: 'heavy' },
  { shape: 'pill', face: 'soft', colour: '#ff6fb0', manner: 'ticking' },
  { shape: 'hex', face: 'heavy', colour: '#4db8ff', manner: 'floaty' },
  { shape: 'arch', face: 'grotesk', colour: '#9be15d', manner: 'formal' },
  { shape: 'wedge', face: 'serif', colour: '#ffa24d', manner: 'bouncy' },
  { shape: 'ring', face: 'round', colour: '#e58bff', manner: 'ticking' }];

const RHYTHM: Record<ActName, number> = { meet: 10, carry: 10, join: 7,
  cross: 8, close: 6 };

/** Cast colours that read on a light ground. */
const DEEP = ['#b23a20', '#0b6e5a', '#4a3ab0', '#a32d6b', '#1b5e8c',
  '#4c6b12', '#8a4b08', '#6d2e86'];

export interface Brand { ground?: string; ink?: string; accent?: string }

/** The client's colours where they read, else the house ones. */
function paletteOf(b: Brand, cast: Member[]) {
  const ground = b.ground ?? '#10151c';
  const light = luminance(ground) > 0.4;
  const reads = (c: string | undefined, floor: number) =>
    c && contrast(c, ground) >= floor ? c : undefined;
  return { ground,
    paper: reads(b.ink, 7) ?? (light ? '#14181d' : '#f4f6f8'),
    accent: reads(b.accent, 3) ?? (light ? '#8a5a00' : '#f7c948'),
    cast: light ? cast.map((m, i) => ({ ...m, colour: DEEP[i]! })) : cast };
}

export function fallbackDirection(s: Script,
  brand: Brand = {}): Direction {
  const words = s.meet.systems.length;
  const rhythm = { ...RHYTHM };
  for (const a of ACTS) rhythm[a] = Math.max(RHYTHM[a], floorsOf(words)[a]);
  return { metaphor: 'Strangers in one room, backs turned; one question '
    + 'carried by hand; an introduction locks them into one form.',
  ...paletteOf(brand, CAST.slice(0, words)),
  display: 'grotesk', eyes: true, carrier: 'cursor', lock: 'quadrants',
  rhythm };
}
