// The schema of a design document: every fault in plain words, so the
// design agent can put it right. [] means it may be drawn.
import { COVER_MIN, FACES, GROUNDS, HIERARCHY, MARGIN, SCRIMS, SIZES,
  SLOTS, THREADS, TONES, WEIGHTS, type Box, type FrameDoc, type Screen }
  from "./types";

export interface Want { frames: number; height: number;
  screens: Screen[]; photo: boolean }

type Any = Record<string, unknown>;
const isObj = (v: unknown): v is Any => !!v && typeof v === "object"
  && !Array.isArray(v);
const num = (v: unknown): v is number => typeof v === "number"
  && Number.isFinite(v);
const oneOf = (v: unknown, set: readonly unknown[]) => set.includes(v);

function boxFaults(b: unknown, at: string, h: number, safe: boolean):
string[] {
  if (!isObj(b) || !["x", "y", "w", "h"].every((k) => num(b[k]))) {
    return [`${at} needs x, y, w and h`];
  }
  const { x, y, w, h: tall } = b as unknown as Box;
  if (w <= 0 || tall <= 0) return [`${at} has no size`];
  const inside = x >= MARGIN && y >= MARGIN && x + w <= 1080 - MARGIN
    && y + tall <= h - MARGIN;
  if (safe && !inside) return [`${at} leaves the safe area: keep `
    + `${MARGIN} px from every edge of 1080 x ${h}`];
  // a picture may bleed off the canvas, not sit outside it
  const seen = x < 1080 && y < h && x + w > 0 && y + tall > 0;
  return seen && w <= 2600 && tall <= 2600 ? [] : [`${at} is off canvas`];
}

function pictureFaults(p: unknown, at: string, want: Want): string[] {
  if (p === undefined) return [];
  if (!isObj(p)) return [`${at} is not an object`];
  const out = boxFaults(p.box, `${at}.box`, want.height, false);
  const ids = want.screens.map((s) => `screen:${s.id}`);
  const sources = [...(want.photo ? ["photo"] : []), ...ids];
  if (!oneOf(p.source, sources)) out.push(`${at}.source is one of `
    + `${sources.join(", ")}`);
  const c = p.crop;
  if (c !== undefined && !(Array.isArray(c) && c.length === 4
    && c.every((n) => num(n) && n >= 0 && n <= 1) && c[2] >= 0.15
    && c[3] >= 0.1 && c[0] + c[2] <= 1.001 && c[1] + c[3] <= 1.001)) {
    out.push(`${at}.crop is [x, y, width, height] as fractions of the `
      + "source, at least 0.15 wide and 0.1 tall");
  }
  if (p.scrim !== undefined && !oneOf(p.scrim, SCRIMS)) out.push(
    `${at}.scrim is one of ${SCRIMS.join(", ")}`);
  if (p.radius !== undefined && !(num(p.radius) && p.radius >= 0
    && p.radius <= 48)) out.push(`${at}.radius is 0 to 48`);
  return out;
}

function lineFaults(l: unknown, at: string): string[] {
  if (!isObj(l) || !oneOf(l.slot, SLOTS)) return [`${at}.slot is one of `
    + SLOTS.join(", ")];
  const r = SIZES[l.slot as keyof typeof SIZES];
  const out: string[] = [];
  if (!num(l.size) || l.size < r.min || l.size > r.max) out.push(
    `${at}.size for ${l.slot} is ${r.min} to ${r.max}`);
  if (l.weight !== undefined && !oneOf(l.weight, WEIGHTS)) out.push(
    `${at}.weight is one of ${WEIGHTS.join(", ")}`);
  if (l.tone !== undefined && !oneOf(l.tone, TONES)) out.push(
    `${at}.tone is one of ${TONES.join(", ")}`);
  if (l.gap !== undefined && !(num(l.gap) && l.gap >= 0 && l.gap <= 160)) {
    out.push(`${at}.gap is 0 to 160`);
  }
  return out;
}

function stackFaults(stack: unknown, at: string, cover: boolean):
string[] {
  if (!Array.isArray(stack) || !stack.length || stack.length > 4) {
    return [`${at}.text.stack holds one to four lines`];
  }
  const out = stack.flatMap((l, i) => lineFaults(l, `${at}.stack[${i}]`));
  if (out.length) return out;
  const size = (s: string) => (stack as { slot: string; size: number }[])
    .find((l) => l.slot === s)?.size;
  const head = size("headline"), sub = size("support");
  if (head === undefined) return [`${at} has no headline`];
  if (new Set(stack.map((l) => (l as Any).slot)).size !== stack.length) {
    return [`${at} sets a slot twice`];
  }
  if (cover && head < COVER_MIN) out.push(`${at}: the cover headline is `
    + `at least ${COVER_MIN} px, to read at thumb size`);
  if (sub !== undefined && head < sub * HIERARCHY) out.push(`${at}: the `
    + `headline is at least ${HIERARCHY} times the supporting line`);
  return out;
}

function frameFaults(f: unknown, i: number, want: Want): string[] {
  const at = `frames[${i}]`;
  if (!isObj(f) || !isObj(f.text) || !isObj(f.mark)) return [
    `${at} needs ground, text and mark`];
  const out = [...pictureFaults(f.picture, `${at}.picture`, want),
    ...boxFaults(f.text.box, `${at}.text.box`, want.height, true),
    ...stackFaults(f.text.stack, at, i === 0)];
  if (!oneOf(f.ground, GROUNDS)) out.push(`${at}.ground is one of `
    + GROUNDS.join(", "));
  const corners = ["top-start", "top-end", "bottom-start", "bottom-end"];
  const m = f.mark;
  if (!oneOf(m.corner, corners)) out.push(`${at}.mark.corner is one of `
    + corners.join(", "));
  if (!num(m.size) || m.size < 26 || m.size > 56) out.push(
    `${at}.mark.size is 26 to 56`);
  const a = f.text.accentWords;
  if (a !== undefined && !(num(a) && a >= 0 && a <= 4)) out.push(
    `${at}.text.accentWords is 0 to 4`);
  if (f.rule !== undefined) out.push(...boxFaults(f.rule, `${at}.rule`,
    want.height, false));
  return out;
}

/** A carousel keeps one look: the wordmark never moves or changes. */
function setFaults(frames: FrameDoc[]): string[] {
  const marks = new Set(frames.map((f) => `${f.mark.corner} `
    + f.mark.size));
  if (marks.size > 1) return ["keep the wordmark in one corner at one "
    + "size on every frame"];
  const same = new Set(frames.map((f) => JSON.stringify([f.picture?.box,
    f.picture?.source, f.picture?.crop, f.text.box])));
  return frames.length > 2 && same.size === 1 ? ["every frame has the "
    + "same layout: vary the composition from frame to frame"] : [];
}

/** The one-system mark of a carousel. No line is drawn for it (5bd). */
function threadFaults(thread: unknown, frames: FrameDoc[]): string[] {
  if (thread === undefined) return [];
  if (!oneOf(thread, THREADS)) return [`thread is one of ${THREADS
    .join(", ")}`];
  return frames.length < 3 ? ["a thread needs three frames or more"] : [];
}

/** A design is laid out for its order; it names no ready-made family,
 * on the document or on a frame (4tj). */
function familyFaults(doc: Any): string[] {
  const at = [doc, ...(Array.isArray(doc.frames) ? doc.frames : [])];
  return at.some((o) => isObj(o) && o.family !== undefined) ? [
    "a design document names no `family`: lay out this order's own "
    + "type, grid, picture and rule lines"] : [];
}

export function checkDoc(doc: unknown, want: Want): string[] {
  if (!isObj(doc) || doc.v !== 1 || !Array.isArray(doc.frames)) {
    return ["a design document is { v: 1, frames: [...] }"];
  }
  const named = familyFaults(doc);
  if (named.length) return named;
  if (doc.face !== undefined && !oneOf(doc.face, FACES)) return [
    `face is one of ${FACES.join(", ")}`];
  if (doc.frames.length !== want.frames) return [
    `give exactly ${want.frames} frames, not ${doc.frames.length}`];
  const out = doc.frames.flatMap((f, i) => frameFaults(f, i, want));
  if (out.length) return out;
  return [...threadFaults(doc.thread, doc.frames as FrameDoc[]),
    ...setFaults(doc.frames as FrameDoc[])];
}
