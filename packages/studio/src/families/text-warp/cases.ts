// Rendered cases: each kind in English and Arabic, in its own window.
import type { Case } from '../../family';

const EN = (text: string) => ({ text, lang: 'en' });
const AR = (text: string) => ({ text, lang: 'ar' });
const EN_LINE = 'Dubai after dark';
const AR_LINE = 'دبي تنبض بالحياة';

const make = (name: string, text: object, kind: string, amount: number,
  extra: Record<string, unknown> = {}): Case => ({
  name: `text warp ${name}`, component: 'text-warp', rest: 40, length: 90,
  props: { text, size: 130, y: 0.45, kind, amount, ...extra },
});

export const CASES: Case[] = [
  make('en arc', EN(EN_LINE), 'arc', 0.6),
  make('ar arc', AR(AR_LINE), 'arc', 0.6),
  make('en wave', EN(EN_LINE), 'wave', 0.6),
  make('ar wave', AR(AR_LINE), 'wave', 0.6),
  make('en flag', EN(EN_LINE), 'flag', 0.8),
  make('ar flag', AR(AR_LINE), 'flag', 0.8),
  make('en bulge', EN(EN_LINE), 'bulge', 0.8),
  make('ar bulge', AR(AR_LINE), 'bulge', 0.8),
];
