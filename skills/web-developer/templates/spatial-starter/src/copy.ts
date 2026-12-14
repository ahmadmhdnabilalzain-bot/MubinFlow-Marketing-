// Placeholder copy. Replace per brief; keep lines short, because each
// line is one masked row of the split-line reveal.
import type { Locale } from './types';

interface StopCopy {
  kicker: string;
  lines: string[];
  /** Index of the line that fits the full width (-1 for none). */
  fit: number;
}

export interface Copy {
  stillAlt: string;
  skip: string;
  nav: string[];
  stops: StopCopy[];
  cta: string;
}

export const COPY: Record<Locale, Copy> = {
  en: {
    stillAlt: 'A crystal-glass ampersand lit from the side, floating in a '
      + 'dark field of drifting metal fragments.',
    skip: 'Skip to content',
    nav: ['Index', 'Contact'],
    stops: [
      { kicker: 'Arrive', lines: ['Light has', 'a shape.'], fit: -1 },
      { kicker: 'Pass through', lines: ['Move through', 'the work.'],
        fit: -1 },
      { kicker: 'Land', lines: ['Make it', 'yours.'], fit: 1 },
    ],
    cta: 'Start a project',
  },
  ar: {
    stillAlt: 'رمز "&" من الزجاج البلوري تضيئه إضاءة جانبية، يطفو في '
      + 'فضاء داكن بين شظايا معدنية.',
    skip: 'انتقل إلى المحتوى',
    nav: ['الفهرس', 'تواصل'],
    stops: [
      { kicker: 'الوصول', lines: ['للضوء', 'شكل.'], fit: -1 },
      { kicker: 'العبور', lines: ['تحرّك عبر', 'العمل.'], fit: -1 },
      { kicker: 'الاستقرار', lines: ['اجعله', 'لك.'], fit: 1 },
    ],
    cta: 'ابدأ مشروعاً',
  },
};
