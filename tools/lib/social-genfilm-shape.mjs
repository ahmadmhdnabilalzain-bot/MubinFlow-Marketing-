// A film's shape comes from the platform the piece is made for (LEDGER
// 5ax: "for aspect ratio it depends on the platform"), never one fixed
// ratio. A reel or a story is upright everywhere; any other film takes its
// platform's own shape. No video maker offers 4:5, so it is made at 3:4
// and cropped by the join. A platform this table does not know is refused.
// A film asked with neither platform nor kind is a reel.

const shape = (aspect, width, height, made = aspect) =>
  Object.freeze({ aspect, width, height, made });
export const SHAPES = Object.freeze({
  upright: shape('9:16', 1080, 1920),
  feed: shape('4:5', 1080, 1350, '3:4'),
  wide: shape('16:9', 1920, 1080) });
export const REEL = SHAPES.upright;

const UPRIGHT_KINDS = ['reel', 'story'];
const BY_PLATFORM = Object.freeze({ instagram: SHAPES.feed,
  facebook: SHAPES.feed, youtube: SHAPES.wide, linkedin: SHAPES.wide,
  x: SHAPES.wide, website: SHAPES.wide, tiktok: SHAPES.upright,
  snapchat: SHAPES.upright });

/** The shape of the piece `w` ({ platform, kind }). */
export function shapeOf({ platform, kind } = {}) {
  if (UPRIGHT_KINDS.includes(kind)) return SHAPES.upright;
  if (platform === undefined) return REEL;
  const got = BY_PLATFORM[String(platform).toLowerCase()];
  if (!got) throw new Error(`no film shape is set for the platform `
    + `"${platform}" (5ax); nothing was made`);
  return got;
}

export const shapeOfFilm = (film) => film?.shape ?? REEL;

/** The word a prompt says the film's shape with. */
export const wordOf = (s = REEL) => (s.width > s.height ? 'Wide'
  : 'Vertical');
