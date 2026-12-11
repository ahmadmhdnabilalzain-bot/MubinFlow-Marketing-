// References in a prompt. Every reference has a tag kept exactly as
// the host gave it, one role, what to take and what not to take. The
// builder writes the binding in the prompt, one reference at a time,
// images then films then audio; it never says "images 1 to 4 are four
// characters". checkRefs refuses what a mode or a family cannot take:
// the roles a mode allows, counts over the family's limits, an empty
// or repeated tag, a role with no word on what to take, and, for
// MiniMax, frames mixed with subject references (the maker file
// makers-video-kling-minimax.md: image to video and reference to
// video cannot be mixed in one request).
import { LIMITS } from "./prompt-limits";
import {
  issue, type Family, type FilmMode, type Issue, type Ref, type RefRole,
} from "./prompt-types";

const IGNORE: Partial<Record<RefRole, string>> = {
  "appearance": "the background and the pose",
  "place": "any people in it",
  "style": "its subjects",
  "motion": "the person and the place",
  "voice": "any music",
};

const TAKES: Record<RefRole, string> = {
  "appearance": "the appearance of", "place": "the layout and light of",
  "style": "the palette, light and texture of",
  "motion": "the movement and pace of", "voice": "the voice of",
  "first-frame": "", "last-frame": "", "source": "",
};

/** Roles a family's refs may carry, by kind, for each mode. */
const NEEDS: Record<FilmMode, (r: Ref[]) => string | undefined> = {
  text: (r) => r.length > 0 ? "text mode takes no references"
    : undefined,
  image: (r) => r.filter((x) => x.role === "first-frame").length === 1
    && r.length === 1 ? undefined
    : "image mode takes exactly one reference, the first frame",
  frames: (r) => r.some((x) => x.role === "first-frame")
    && r.every((x) => x.role === "first-frame"
      || x.role === "last-frame") ? undefined
    : "frames mode takes a first frame and optionally a last frame",
  references: (r) => r.length > 0 ? undefined
    : "references mode needs at least one reference",
  edit: (r) => r.length === 1 && r[0]!.role === "source"
    && r[0]!.kind === "video" ? undefined
    : "edit mode takes exactly one source film",
  extend: (r) => r.length === 1 && r[0]!.role === "source"
    && r[0]!.kind === "video" ? undefined
    : "extend mode takes exactly one source film",
};

const FRAMES = new Set<RefRole>(["first-frame", "last-frame"]);

/** MiniMax H3 refuses frames and subject references in one request. */
function mixed(f: Family, refs: Ref[], r: Issue[]): void {
  if (f !== "minimax") return;
  const frames = refs.filter((x) => FRAMES.has(x.role)).length;
  if (frames > 0 && frames < refs.length) r.push(issue("refs-mix",
    "minimax cannot mix a first or last frame with subject "
    + "references in one request: make a frames clip or a references "
    + "clip, not both"));
}

function counts(f: Family, refs: Ref[], r: Issue[]): void {
  const lim = LIMITS[f].refs;
  if (lim === undefined) return;
  for (const k of ["image", "video", "audio"] as const) {
    const n = refs.filter((x) => x.kind === k).length;
    if (n > lim[k]) r.push(issue("refs-over", `${f} takes at most ${
      lim[k]} ${k} references; got ${n}`));
  }
  if (refs.length > lim.all) r.push(issue("refs-over",
    `${f} takes at most ${lim.all} references in all`));
}

/** Checks on the list of references; tags must be present and unique. */
export function checkRefs(f: Family, mode: FilmMode, refs: Ref[],
  w: Issue[], r: Issue[]): void {
  const bad = NEEDS[mode](refs);
  if (bad !== undefined) r.push(issue("refs-mode", bad));
  const seen = new Set<string>();
  for (const x of refs) {
    if (x.tag.trim() === "") r.push(issue("ref-tag", "a tag is empty"));
    if (seen.has(x.tag)) r.push(issue("ref-tag",
      `tag ${x.tag} is used twice`));
    seen.add(x.tag);
    if (x.use.trim() === "" && x.role !== "first-frame"
      && x.role !== "last-frame" && x.role !== "source") r.push(issue(
      "ref-use", `${x.tag} has a role but no word on what to take`));
  }
  counts(f, refs, r);
  mixed(f, refs, r);
  const subjects = refs.filter((x) => x.role === "appearance"
    && x.kind === "image").length;
  if (subjects > 8) w.push(issue("refs-many",
    "above 8 subject pictures, stability falls: select by scene"));
}

const KIND_ORDER = { image: 0, video: 1, audio: 2 } as const;

/** One binding sentence for a reference. */
export function bind(x: Ref): string {
  if (x.role === "first-frame") return `${x.tag} is the first frame.`;
  if (x.role === "last-frame") return `${x.tag} is the last frame.`;
  if (x.role === "source") return `${x.tag} is the source film.`;
  const no = x.ignore ?? IGNORE[x.role] ?? "everything else";
  return `${x.tag} defines ${TAKES[x.role]} ${x.use}. Ignore ${no} `
    + "from it.";
}

/** The binding sentences, images then films then audio. */
export function bindAll(refs: Ref[]): string[] {
  return refs.slice().sort((a, b) => KIND_ORDER[a.kind]
    - KIND_ORDER[b.kind]).map(bind);
}
