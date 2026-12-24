// A post read against the law pages (ad-law.ts): every post of a
// regulated client, and any post with words code noticed (5br). The
// number is asked once and put in the caption; words not allowed go back
// to the writer. A regulated post unread is held, never passed.
import {
  askNumber, numberOf, PERMITS, type ClientPermit,
} from "./permit-said";
import { permitLine } from "./permit-lines";
import { captionNotes } from "./social-caption-gate";
import { save, tell, type Ctx } from "./social-order-ctx";
import { isVideo } from "./social-script";
import type { ClientAct, SeniorAnswer, SocialPiece }
  from "./social-order-types";

// a video is read with what it says and writes on screen, a designed
// picture with the words drawn on it
const wordsOf = (p: SocialPiece) => [...new Set([p.caption.en,
  p.caption.ar, ...p.hashtags ?? [], p.script?.en, p.script?.ar,
  ...p.onPicture ?? []])]
  .filter((w): w is string => !!w);
// why it cannot be judged: words of its own are not with it
const unread = (p: SocialPiece) => {
  if (isVideo(p)) {
    return p.script?.en && p.script.ar ? null
      : "the video's spoken and on-screen words are not with it: not judged";
  }
  return p.design && !p.design.skipped && !p.onPicture?.length
    ? "the words on the picture are not with it: not judged" : null;
};

const askOf = (c: Ctx, p: SocialPiece, notes: string[]) => ({
  client: c.client, platform: p.platform, words: wordsOf(p),
  ...(notes.length ? { notes } : {}),
  ...(c.regulated ? {} : { general: true }) });

/** All of the order's posts that need the reading, in one go. */
export async function lawPrime(c: Ctx, pieces: SocialPiece[]) {
  const asks = [];
  for (const p of pieces) {
    const notes = await captionNotes(p);
    if ((c.regulated || notes.length) && !unread(p)) {
      asks.push(askOf(c, p, notes));
    }
  }
  await c.p.law?.prime?.(asks);
}

export async function lawOfPiece(c: Ctx, p: SocialPiece):
  Promise<SeniorAnswer> {
  const notes = await captionNotes(p);
  if (!c.regulated && !notes.length) return { ok: true, piece: p };
  const why = unread(p);
  if (why) return { ok: false, reasons: [why] };
  // with no law reader, an unregulated post stands on the senior seat's
  // reading of its meaning: a word alone refuses nothing
  if (!c.p.law) {
    return c.regulated
      ? { ok: false, reasons: ["the ad-law reading is not joined"] }
      : { ok: true, piece: p };
  }
  const v = await c.p.law.read(askOf(c, p, notes));
  if (v.verdict === "fine") return { ok: true, piece: p };
  if (v.verdict === "not-allowed") {
    return { ok: false, refused: true, reasons: [`Not allowed: ${v.why} `
      + `(${v.page} line ${v.line}: "${v.quote}")`] };
  }
  const had = await c.e.records.get<ClientPermit>(PERMITS,
    `${c.client}/${v.need}`);
  if (had) {
    await tellFiled(c, v.need, had.number);
    return { ok: true, piece: { ...withNumber(p, had.number),
      permit: { need: v.need, number: had.number } } };
  }
  await askNumber(c.e.records, c.client, v.need, c.at);
  await tell(c, `permit/${v.need}`, "stage",
    permitLine("post", v.name));
  return { ok: false, need: v.need,
    reasons: [`waiting for your ${v.name.en} number`] };
}

function withNumber(p: SocialPiece, n: string): SocialPiece {
  const add = (words: string | undefined, line: string) =>
    !words || words.includes(n) ? words : `${words}\n${line}`;
  const en = add(p.caption.en, `Permit or licence no.: ${n}`);
  const ar = add(p.caption.ar, `№ ${n}`);
  return { ...p, caption: { ...(en ? { en } : {}),
    ...(ar ? { ar } : {}) } as SocialPiece["caption"] };
}

const tellFiled = (c: Ctx, need: string, n: string) => tell(c,
  `permit-filed/${need}/${n}`, "stage",
  permitLine("filed", { en: n, ar: n }));

/** A number the client has since corrected replaces the old one in every
 * post not yet approved. */
export async function correctNumbers(c: Ctx) {
  for (const p of c.rec.pieces) {
    if (!p.permit || p.status === "approved") continue;
    const had = await c.e.records.get<ClientPermit>(PERMITS,
      `${c.client}/${p.permit.need}`);
    if (!had || had.number === p.permit.number) continue;
    const old = p.permit.number;
    for (const l of ["en", "ar"] as const) {
      const words = p.caption[l];
      if (words) p.caption[l] = words.replace(old, had.number);
    }
    p.permit = { ...p.permit, number: had.number };
    await tellFiled(c, p.permit.need, had.number);
    await save(c);
  }
}

/** The client's number: checked for form, filed, and the pieces that
 * waited for it are read again at once. */
export async function takeSocialNumber(c: Ctx,
  a: Extract<ClientAct, { kind: "permit-number" }>): Promise<void> {
  const n = numberOf(a.text);
  if (!n) {
    await tell(c, `permit-form/${a.need}/${a.id}`, "stage",
      permitLine("form"));
    return;
  }
  await c.e.records.put(PERMITS, `${c.client}/${a.need}`,
    { number: n, at: c.at, by: c.client });
  for (const p of c.rec.pieces) {
    if (p.need === a.need) delete p.checkedAt;
  }
}
