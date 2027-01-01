// The two lines no word list or digit may close (5dq): a licence the
// sector needs, and the logo file. The closing reader answers one more
// thing of each, and only its yes closes.
import { marketingClientLine,
  type MarketingIntakeChatState } from "@payroll/contract";
import { marketingIntakeLine, type MarketingIntakeAsked }
  from "./intake-lines";
import type { MarketingFiles } from "../ports";

type State = MarketingIntakeChatState;

/** A licence the client's sector needs. */
export const marketingLicenceNeeded = (q: MarketingIntakeAsked,
  sector: string | undefined) => q.field === "licence"
  && sector !== undefined && q.requiredFor?.includes(sector) === true;

const LICENCE = "Does the client say that they HOLD a valid licence now? "
  + "`proven`: yes, no or unclear. A number alone proves nothing: "
  + "cancelled, expired, applied for or 'we have none' is no.";
const LOGO = "Is the file in `file` THEIR OWN logo, by their words and by "
  + "what it shows? `proven`: yes, no or unclear. A photo of a shop, a "
  + "person or a product is no.";

/** What the reader must answer of this line, or nothing. */
export function marketingProve(st: Pick<State, "service" | "sector"
  | "floor">, field: string): string | undefined {
  const q = marketingIntakeLine(st.service, field);
  if (!q) return undefined;
  if (marketingLicenceNeeded(q, st.sector)) return LICENCE;
  // our own approval wrote the logo it names: nothing of theirs to read
  const at = st.floor[field];
  return field === "logoFiles" && q.waitsFor !== undefined
    && at?.file !== undefined && at.said !== undefined ? LOGO : undefined;
}

/** The file a line names, as the reader is told of it. */
export function marketingProofFile(st: State, field: string) {
  const ref = st.floor[field]?.file;
  const u = (st.uploads ?? []).find((x) => x.ref === ref);
  return u ? { ref: u.ref, name: u.name,
    kind: u.name.split(".").pop()!.toLowerCase() } : undefined;
}

const PICTURE: Record<string, string> = { png: "image/png",
  jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp" };
/** What a model takes of one picture. */
const SEEN = 5 * 1024 * 1024;

/** The lines with the file itself beside them where a seat can look: a
 * picture that can be read. Any other file goes by name and kind. */
export async function marketingProofPictures<L extends
  { file?: { ref: string; kind: string } }>(
  files: Pick<MarketingFiles, "read">, client: string, lines: L[]) {
  return Promise.all(lines.map(async (l) => {
    const mediaType = l.file ? PICTURE[l.file.kind] : undefined;
    if (!mediaType) return l;
    const r = await files.read(client, l.file!.ref);
    return r.ok && r.bytes.length <= SEEN
      ? { ...l, picture: { bytes: r.bytes, mediaType } } : l;
  }));
}

/** The client told, once, before our own last message. */
function told(st: State, text: string): State {
  if (st.turns.some((t) => t.text === text)) return st;
  const at = st.turns.at(-1)?.at ?? new Date(0).toISOString();
  const cut = st.turns.at(-1)?.from === "agent"
    ? st.turns.length - 1 : st.turns.length;
  return { ...st, turns: [...st.turns.slice(0, cut),
    { from: "agent", at, text }, ...st.turns.slice(cut)] };
}

/** The record after a line the reader did not find proven: a licence
 * goes to our team, once; the client is told what is still wanted. */
export function marketingUnproven(st: State, field: string,
  asked: string): State {
  const at = st.floor[field]!;
  const words = at.toRead?.reply ?? at.value;
  if (field === "logoFiles") {
    // a reply we still ask about says so itself
    if (at.toRead) return st;
    return told(st, marketingClientLine("intake-musts.logo")[
      /\p{Script=Arabic}/u.test(words) ? "ar" : "en"]);
  }
  const was = st.musts?.[field];
  if (was && !was.closed) return st;
  return { ...st, musts: { ...st.musts, [field]: { words, question: asked,
    said: at.said ?? "", lack: true,
    ...(was ? { opening: (was.opening ?? 0) + 1 } : {}) } } };
}

/** The must of a proven line is over. */
export function marketingProven(st: State, field: string): State {
  const was = st.musts?.[field];
  return !was || was.closed ? st
    : { ...st, musts: { ...st.musts, [field]: { ...was, closed: true } } };
}
