// The font pair the studio is tested with. Files are fetched by
// `pnpm --filter @payroll/marketing-studio assets` into assets/fonts.

export interface FontPair {
  family: string;
  licence: string;
  /** Arabic size multiplier, measured: Latin x-height over Arabic body. */
  arabicScale: number;
  files: { id: string; lang: 'en' | 'ar'; weight: number; file: string }[];
}

export const MARKETING_STUDIO_FONT_PAIR: FontPair = {
  family: 'IBM Plex Sans and IBM Plex Sans Arabic',
  licence: 'SIL Open Font Licence 1.1',
  arabicScale: 1.17,
  files: [
    { id: 'plex', lang: 'en', weight: 400,
      file: 'assets/fonts/IBMPlexSans-Regular.woff2' },
    { id: 'plex', lang: 'en', weight: 700,
      file: 'assets/fonts/IBMPlexSans-Bold.woff2' },
    { id: 'plex-ar', lang: 'ar', weight: 400,
      file: 'assets/fonts/IBMPlexSansArabic-Regular.woff2' },
    { id: 'plex-ar', lang: 'ar', weight: 700,
      file: 'assets/fonts/IBMPlexSansArabic-Bold.woff2' },
  ],
};
