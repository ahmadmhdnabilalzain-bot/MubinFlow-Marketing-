// The direction code falls back to when the seat's cannot be used, so a
// film is still made with nobody stepping in.
import type { Direction, Member, Script, ActName } from './types';
import { ACTS, BEAT } from './types';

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

export function fallbackDirection(s: Script): Direction {
  const words = s.meet.systems.length;
  const rhythm = { ...RHYTHM };
  for (const a of ACTS) rhythm[a] = Math.max(RHYTHM[a], Math.ceil(
    (a === 'meet' ? (words * 2 + 6) / 3.5 + 1 : 0) * 30 / BEAT));
  return { metaphor: 'Strangers in one room, backs turned; one question '
    + 'carried by hand; an introduction locks them into one form.',
  ground: '#10151c', paper: '#f4f6f8', accent: '#f7c948',
  display: 'grotesk', eyes: true, carrier: 'cursor', lock: 'quadrants',
  cast: CAST.slice(0, words), rhythm };
}
