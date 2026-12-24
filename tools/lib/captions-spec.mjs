// Timed captions for the social videos (W-CAPTIONS): the numbers and
// the words that refuse a bad ask. The numbers each carry their source
// or are marked as judgement. The language is the one the client chose
// (LEDGER 5bf); the font is picked by its script.

/** The loudness every caption pass brings the sound to: two-pass
 * ffmpeg loudnorm, measured first and then applied as a straight gain.
 * SOURCE: the product's own delivery level, the same -14 LUFS
 * integrated and -1 dBTP as `LOUD` in
 * packages/delivery-profiles/src/common.ts (a test keeps the two
 * equal). No platform page read states a target for a reel or a
 * story, so this is the product's choice, not a platform rule; the
 * measure is ITU-R BS.1770 / EBU R 128 (loudnorm's own method).
 * `toleranceLu` is the product's judgement, as in the profiles. */
export const LOUDNESS_TARGET = Object.freeze({
  integratedLufs: -14, truePeakDb: -1, lra: 11, toleranceLu: 1,
  source: 'product delivery level (delivery-profiles LOUD); no '
    + 'platform states a target; measured as ITU-R BS.1770 / EBU R 128',
});

/** Reading limits for an upright phone. English and Arabic are the
 * same as LIMITS_TALL in packages/delivery-profiles/src/captions-limits.ts
 * (a test keeps them equal). SOURCE: Netflix timed-text style guides,
 * 20 characters a second for adult programmes, a shortest event of
 * 5/6 s; 32 characters a line and a 5 s longest event are the
 * product's own narrowing for a phone held upright. */
export const READING = Object.freeze({
  charsPerLine: 32, maxLines: 2, maxCharsPerSecond: 20,
  minSeconds: 5 / 6, maxSeconds: 5, gapSeconds: 0.08, pauseSeconds: 0.9,
});

/** The frames a caption may be burned onto. `safe` is the share of
 * the frame kept clear at each edge. 9:16: the margins Meta publishes
 * for 9:16 placements (META_ZONE in delivery-profiles common.ts).
 * 4:5 and 1:1: judgement, no platform publishes one; the sides match
 * 9:16 and the bottom keeps clear of the caption bar a feed post
 * carries under the picture. */
export const RATIOS = Object.freeze({
  '9:16': { width: 1080, height: 1920, fontPx: 68, safe: { top: 0.14,
    bottom: 0.35, left: 0.06, right: 0.06 }, basis: 'published: the '
    + 'margins Meta states for 9:16 (delivery-profiles META_ZONE)' },
  '4:5': { width: 1080, height: 1350, fontPx: 62, safe: { top: 0.06,
    bottom: 0.14, left: 0.06, right: 0.06 }, basis: 'judgement: no '
    + 'platform publishes a 4:5 margin; sides as 9:16' },
  '1:1': { width: 1080, height: 1080, fontPx: 58, safe: { top: 0.06,
    bottom: 0.14, left: 0.06, right: 0.06 }, basis: 'judgement: no '
    + 'platform publishes a 1:1 margin; sides as 9:16' },
});

/** The fonts the burn uses, both shipped in packages/brand-kit/fonts
 * (OFL licences beside them). The Arabic style is Encoding 178. */
export const FONTS = Object.freeze({
  en: { family: 'Inter', file: 'Inter-Bold.otf', encoding: 1, scale: 1 },
  ar: { family: 'Noto Sans Arabic', file: 'NotoSansArabic-Bold.ttf',
    encoding: 178, scale: 1.1 },
});
export const FONTS_DIR = new URL('../../packages/brand-kit/fonts',
  import.meta.url).pathname;

/** The font of each script we ship one for. */
const SCRIPT_FONT = { Latn: 'en', Cyrl: 'en', Grek: 'en', Arab: 'ar' };
const scriptOf = (lang) => /^[a-z]{2}$/.test(lang ?? '')
  ? new Intl.Locale(lang).maximize().script : undefined;

/** The font a language is burned with, or undefined: we ship none. */
export const fontOf = (lang) => FONTS[SCRIPT_FONT[scriptOf(lang)]];

/** Why a language cannot be captioned, or null. */
function languageRefusal(lang) {
  const script = scriptOf(lang);
  if (!script) return 'captions.lang is the two-letter language code '
    + 'the client chose, such as "en", "ar" or "fr"';
  return SCRIPT_FONT[script] ? null : `there is no caption font for the `
    + `${script} script ("${lang}"): add one to packages/brand-kit/fonts `
    + 'and name it in captions-spec before this language is captioned';
}

/** Whisper models the order may name; `.en` ones are English only. */
export const MODELS = Object.freeze(['tiny', 'tiny.en', 'base',
  'base.en', 'small', 'small.en']);
export const DEFAULT_MODEL = 'small';
export const KEYS = Object.freeze(['lang', 'audio', 'ratio', 'model',
  'burn']);

const AUDIO = /^[\w-][\w.-]*\.(wav|mp3|m4a|aac|ogg|flac|mp4|mov)$/i;
const obj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** The ratio of a frame in pixels, as a key of RATIOS, or undefined. */
export function ratioOf(width, height) {
  return Object.keys(RATIOS).find((k) => {
    const r = RATIOS[k];
    return Math.abs(width / height - r.width / r.height) < 0.01;
  });
}

/** The reasons a `captions` ask cannot be made, in words; [] when it
 * can. `film` is the frame the order's film has ({ width, height }),
 * when it is known: a caption laid for one ratio is not burned onto
 * another. */
export function captionsRefusal(c, film) {
  if (!obj(c)) return ['captions is { lang, audio, ratio?, model?, '
    + 'burn? }: "lang" the language the client chose, "audio" the '
    + 'voice-over file kept beside the film'];
  const out = [];
  for (const k of Object.keys(c)) {
    if (!KEYS.includes(k)) out.push(`captions has no key "${k}"; its `
      + `keys are ${KEYS.join(', ')}`);
  }
  const lost = languageRefusal(c.lang);
  if (lost) out.push(lost);
  if (typeof c.audio !== 'string' || !AUDIO.test(c.audio)) {
    out.push('captions.audio names the voice-over file kept beside the '
      + 'film, a plain file name ending .wav, .mp3, .m4a, .aac, .ogg, '
      + '.flac, .mp4 or .mov (no folder)');
  }
  if (c.ratio !== undefined && !RATIOS[c.ratio]) out.push(
    `captions.ratio is one of ${Object.keys(RATIOS).join(', ')}`);
  if (c.model !== undefined && !MODELS.includes(c.model)) out.push(
    `captions.model is one of ${MODELS.join(', ')}`);
  if (c.model?.endsWith('.en') && c.lang !== 'en') out.push(
    `captions.model "${c.model}" is English only; "${c.lang}" needs a `
    + 'model without .en');
  if (c.burn !== undefined && typeof c.burn !== 'boolean') out.push(
    'captions.burn is true or false');
  const want = RATIOS[c.ratio ?? '9:16'] ? (c.ratio ?? '9:16')
    : undefined;
  const have = film ? ratioOf(film.width, film.height) : undefined;
  if (want && film && have !== want && c.burn !== false) out.push(
    `captions.ratio ${want} does not fit this film (${film.width}x${
      film.height}${have ? `, a ${have} frame` : ''}); a caption is `
    + 'laid for the frame it is burned onto: change the ratio or set '
    + 'burn to false to deliver the caption files only');
  return out;
}
