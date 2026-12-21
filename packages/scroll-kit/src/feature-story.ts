// A long-scroll product story with a media slot for every feature: the
// plan says what each slot wants, the order fills the slots with its own
// pictures (or posters), the faults name every slot left empty or half
// filled, and the markup keeps each slot's shape so nothing jumps.
import { no, type Result } from "./types";

export const FEATURE_MAX = 8;
export type SlotMedia = { kind: "image" | "video"; src: string;
  alt: string; width: number; height: number; poster?: string };
export type FeatureSlot = { id: string; title: string; body: string;
  /** Width over height the slot keeps (16 / 10 by default). */
  ratio: number; media: SlotMedia | null };
export type SlotWant = { id: string; kind: "image"; ratio: number;
  minWidth: number; note: string };

const RATIOS = [16 / 10, 4 / 5, 1, 16 / 10];
const ID = /^[a-z0-9-]{1,40}$/;

/** The empty slots for features: each feature's title and words and the
 * shape its media must have. Ratios vary down the page. */
export function featureSlots(features: { id: string; title: string;
  body: string }[]): Result<FeatureSlot[]> {
  if (features.length < 2 || features.length > FEATURE_MAX)
    return no("bad-input", `a story has 2 to ${FEATURE_MAX} features`);
  const seen = new Set<string>();
  for (const f of features) {
    if (!ID.test(f.id) || seen.has(f.id))
      return no("bad-input", `feature id "${f.id}" is not unique kebab`);
    seen.add(f.id);
    if (!f.title.trim() || !f.body.trim())
      return no("bad-input", `feature "${f.id}" needs a title and words`);
  }
  return { ok: true, value: features.map((f, i) => ({ ...f,
    ratio: RATIOS[i % RATIOS.length]!, media: null })) };
}

/** What the order must make for each slot (the picture plan's lines). */
export const featureWants = (slots: FeatureSlot[]): SlotWant[] =>
  slots.map((s) => ({ id: s.id, kind: "image", ratio: s.ratio,
    minWidth: s.ratio >= 1 ? 1600 : 1200,
    note: `the "${s.title}" feature, alt text required` }));

/** Fills slots by id; an id with no slot is refused. */
export function fillSlots(slots: FeatureSlot[],
  fills: Record<string, SlotMedia>): Result<FeatureSlot[]> {
  for (const id of Object.keys(fills))
    if (!slots.some((s) => s.id === id))
      return no("mismatch", `no feature slot "${id}"`);
  return { ok: true, value: slots.map((s) => ({ ...s,
    media: fills[s.id] ?? s.media })) };
}

/** Every slot that is empty, has no alt, no size, a source that is not
 * one of the order's files or a shape far from the slot's ratio. */
export function slotFaults(slots: FeatureSlot[], files: string[]): string[] {
  const out: string[] = [];
  for (const s of slots) {
    const m = s.media;
    if (!m) { out.push(`${s.id}: the media slot is empty`); continue; }
    if (!m.alt.trim()) out.push(`${s.id}: the media has no alt text`);
    if (!(m.width > 0 && m.height > 0))
      out.push(`${s.id}: the media has no width and height`);
    else if (Math.abs(m.width / m.height / s.ratio - 1) > 0.15)
      out.push(`${s.id}: the media is ${m.width}x${m.height}, not about `
        + `${s.ratio.toFixed(2)}:1`);
    for (const f of [m.src, m.poster]) if (f && !files.includes(f))
      out.push(`${s.id}: "${f}" is not a file of this order`);
    if (m.kind === "video" && !m.poster)
      out.push(`${s.id}: a video slot needs a poster picture`);
  }
  return out;
}

const esc = (t: string): string => t.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function mediaHtml(m: SlotMedia, first: boolean): string {
  const dims = `width="${m.width}" height="${m.height}"`;
  return m.kind === "video"
    ? `<video src="${esc(m.src)}" poster="${esc(m.poster ?? "")}" ${dims} `
      + `controls muted loop playsinline preload="none" `
      + `aria-label="${esc(m.alt)}"></video>`
    : `<img src="${esc(m.src)}" alt="${esc(m.alt)}" ${dims} `
      + `${first ? 'fetchpriority="high"' : 'loading="lazy"'} `
      + `decoding="async">`;
}

/** The story's markup: one section per feature, media beside the words,
 * alternating sides; filled slots only (an empty slot is a fault, not a
 * blank box). Logical properties only, so Arabic mirrors. */
export function featureStoryHtml(slots: FeatureSlot[]): Result<string> {
  const bad = slotFaults(slots, slots.flatMap((s) => [s.media?.src ?? "",
    s.media?.poster ?? ""]));
  if (bad.length) return no("mismatch", bad.join("; "));
  return { ok: true, value: slots.map((s, i) => `<section class="fs-item" `
    + `data-feature="${s.id}"><div class="fs-words"><h3>${esc(s.title)}`
    + `</h3><p>${esc(s.body)}</p></div><figure class="fs-media" `
    + `style="aspect-ratio:${s.ratio.toFixed(3)}" data-slot="${s.id}">`
    + `${mediaHtml(s.media!, i === 0)}</figure></section>`).join("\n") };
}

export const FEATURE_STORY_CSS = `.fs-item{display:grid;
grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);
gap:calc(var(--mf-gap,24px)*1.5);align-items:center;
padding-block:var(--mf-section,96px)}
.fs-item:nth-child(even) .fs-media{order:-1}
.fs-media{margin:0;overflow:hidden;border-radius:var(--mf-r2,8px);
background:color-mix(in oklab,var(--mf-ink,#10151c) 6%,transparent)}
.fs-media img,.fs-media video{display:block;inline-size:100%;
block-size:100%;object-fit:cover}
.fs-words h3{font-weight:var(--mf-w-display,600);
letter-spacing:var(--mf-track-display,0);margin-block:0 .5em}
.fs-words p{max-inline-size:var(--mf-measure,60ch);opacity:.7}
.fs-item{border-block-start:.5px solid rgba(128,128,128,.24)}
.fs-item[data-mf-in="0"]{opacity:0;transform:translateY(24px)}
.fs-item{--fs-ease:var(--mf-ease,cubic-bezier(.2,0,0,1));
transition:opacity var(--mf-slow,400ms) var(--fs-ease),
transform var(--mf-slow,400ms) var(--fs-ease)}
@media (max-width:700px){.fs-item{grid-template-columns:1fr}
.fs-item:nth-child(even) .fs-media{order:0}}
@media (prefers-reduced-motion:reduce){.fs-item{transition:none}
.fs-item[data-mf-in="0"]{opacity:1;transform:none}}`;
