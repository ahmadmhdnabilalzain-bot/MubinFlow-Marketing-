// A regulated client's post read against the law pages (ad-law.ts): the
// number is asked once and put in the caption; words not allowed go back
// to the writer. Unread words are held, never passed.
import {
  askNumber, numberOf, PERMITS, type ClientPermit,
} from "./permit-said";
import { quoted } from "./client-messages";
import { tell, type Ctx } from "./social-order-ctx";
import type { ClientAct, SeniorAnswer, SocialPiece }
  from "./social-order-types";

const wordsOf = (p: SocialPiece) => [p.caption.en, p.caption.ar,
  ...p.hashtags ?? []].filter((w): w is string => !!w);

/** The words of all the order's posts, read in one go. */
export async function lawPrime(c: Ctx, pieces: SocialPiece[]) {
  if (!c.regulated) return;
  await c.p.law?.prime?.(pieces.map((p) => ({ client: c.client,
    platform: p.platform, words: wordsOf(p) })));
}

export async function lawOfPiece(c: Ctx, p: SocialPiece):
  Promise<SeniorAnswer> {
  if (!c.regulated) return { ok: true, piece: p };
  if (!c.p.law) {
    return { ok: false, reasons: ["the ad-law reading is not joined"] };
  }
  const v = await c.p.law.read({ client: c.client, platform: p.platform,
    words: wordsOf(p) });
  if (v.verdict === "fine") return { ok: true, piece: p };
  if (v.verdict === "not-allowed") {
    return { ok: false, refused: true, reasons: [`Not allowed: ${v.why} `
      + `(${v.page} line ${v.line}: "${v.quote}")`] };
  }
  const had = await c.e.records.get<ClientPermit>(PERMITS,
    `${c.client}/${v.need}`);
  if (had) return { ok: true, piece: withNumber(p, had.number) };
  await askNumber(c.e.records, c.client, v.need, c.at);
  await tell(c, `permit/${v.need}`, "stage", {
    en: "A post needs a number before it can go out. Please send your "
      + `${quoted(v.name.en)} number. The rest goes on meanwhile.`,
    ar: "يحتاج منشور إلى رقم قبل نشره. يرجى إرسال رقم "
      + `${quoted(v.name.ar)}. ويستمر العمل على الباقي.` });
  return { ok: false, need: v.need,
    reasons: [`waiting for your ${v.name.en} number`] };
}

function withNumber(p: SocialPiece, n: string): SocialPiece {
  const add = (words: string | undefined, line: string) =>
    !words || words.includes(n) ? words : `${words}\n${line}`;
  const en = add(p.caption.en, `Permit or licence no.: ${n}`);
  const ar = add(p.caption.ar, `رقم التصريح أو الترخيص: ${n}`);
  return { ...p, caption: { ...(en ? { en } : {}),
    ...(ar ? { ar } : {}) } as SocialPiece["caption"] };
}

/** The client's number: checked for form, filed, and the pieces that
 * waited for it are read again at once. */
export async function takeSocialNumber(c: Ctx,
  a: Extract<ClientAct, { kind: "permit-number" }>): Promise<void> {
  const n = numberOf(a.text);
  if (!n) {
    await tell(c, `permit-form/${a.need}/${a.id}`, "stage", {
      en: "That does not look like a permit or licence number. Please "
        + "send it exactly as it is written on your permit.",
      ar: "لا يبدو هذا رقم تصريح أو ترخيص. يرجى إرساله كما هو "
        + "مكتوب في تصريحكم." });
    return;
  }
  await c.e.records.put(PERMITS, `${c.client}/${a.need}`,
    { number: n, at: c.at, by: c.client });
  for (const p of c.rec.pieces) {
    if (p.need === a.need) delete p.checkedAt;
  }
}
