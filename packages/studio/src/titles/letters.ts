// The letter styles. Every face is filed here with its licence; all are
// under the SIL Open Font Licence 1.1 (free for commercial use; text
// beside each file). No system letters: a missing face is an error.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hasArabic } from '../../kit/words';

export const FONT_DIR = path.join(path.dirname(
  fileURLToPath(import.meta.url)), 'fonts');

export interface Face { file: string; source: string }

export interface LetterStyle {
  /** The paid face the owner named, which this one stands for. */
  standsFor: string;
  latin: Face;
  arabic: Face;
}

const npm = (p: string): string => `npm @fontsource/${p} 5.3.1`;
const KIT = 'packages/brand-kit/fonts';
const noto: Face = { file: 'NotoSansArabic-Bold.ttf', source: KIT };

export const LETTER_STYLES = {
  trajan: { standsFor: 'Trajan',
    latin: { file: 'Cinzel-700.ttf', source: npm('cinzel') },
    arabic: { file: 'Amiri-700.ttf', source: npm('amiri') } },
  futura: { standsFor: 'Futura',
    latin: { file: 'Jost-600.ttf', source: npm('jost') },
    arabic: { file: 'ReemKufi-600.ttf', source: npm('reem-kufi') } },
  helvetica: { standsFor: 'Helvetica Neue',
    latin: { file: 'Inter-Bold.otf', source: KIT }, arabic: noto },
  univers: { standsFor: 'Univers',
    latin: { file: 'Archivo-600.ttf', source: npm('archivo') },
    arabic: noto },
} satisfies Record<string, LetterStyle>;

export type StyleName = keyof typeof LETTER_STYLES;

export function faceFor(style: StyleName, text: string): Face {
  const s = LETTER_STYLES[style];
  return hasArabic(text) ? s.arabic : s.latin;
}
