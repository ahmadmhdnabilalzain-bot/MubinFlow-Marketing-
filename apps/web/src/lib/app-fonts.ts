import localFont from "next/font/local";

/** Fallbacks live in app-tokens.css, so the two stacks can be joined.
 * Latin: Inter, one variable file (weights 100 to 900), self-hosted. */
export const inter = localFont({
  src: "../fonts/inter-latin-wght.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
  fallback: [],
  adjustFontFallback: false,
});

/** Arabic: IBM Plex Sans Arabic, three weights, self-hosted. It shares
 * Inter's proportions and stroke contrast, so a mixed line sits level. */
export const plexArabic = localFont({
  src: [
    { path: "../fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2",
      weight: "400", style: "normal" },
    { path: "../fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2",
      weight: "500", style: "normal" },
    { path: "../fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2",
      weight: "600", style: "normal" },
  ],
  variable: "--font-plex-ar",
  display: "swap",
  fallback: [],
  adjustFontFallback: false,
});

/** Class names that put both font variables on the root element. */
export const fontVariables = `${inter.variable} ${plexArabic.variable}`;
