// The creative director's signature on an ad (org/artifacts.json: who
// signs copy-deliverable), after the blind reader and before the client
// is asked. A refusal is a talk with the copywriter (the `return`
// channel of org/talk-channels.json): three rounds, then the seat above.
import { createHash } from "node:crypto";
import {
  marketingTalkJudged, type MarketingTalk, type MarketingTalkSeats,
} from "@payroll/engine/marketing";
import type { PanelRead } from "./ads-preflight";
import type { AdsCreative, AdsPlan } from "./ads-ports";
import type { CreativeMaker } from "./ads-preview";
import type { JobEnv } from "./jobs";

export const ADS_SIGNED = "ads-signed";
export const ADS_SIGN_TALKS = "ads-sign-talk";
const SIGNER = "creative-director", WRITER = "copywriter";

export type AdsSigner = {
  /** One reading by the model of a seat. */
  read: (seat: string) => PanelRead;
  /** The brief, the client's words and the examples they named. */
  about: (client: string, order: string) => Promise<string>;
  /** The bytes of a file of the client's, by its reference. */
  file: (client: string, ref: string) => Promise<Uint8Array>;
};
export type AdsSignature = { by: string; words: string; at: string };

/** What the signature covers: everything of the ad a person would see. */
export const adSignKey = (client: string, order: string,
  c: AdsCreative) => `${client}/${order}/${c.id}/${createHash("sha256")
  .update(JSON.stringify([c.text.en, c.text.ar, c.search ?? null,
    c.picture ?? null, c.media ?? null, c.film ?? null, c.script ?? null]))
  .digest("hex").slice(0, 24)}`;

const QUESTION = "You sign this ad before the client sees it. Read all of "
  + "it against the brief, the client's words and the examples: never "
  + "copied, ours above it. Say clear to sign; stop or unsure when not, "
  + "and in one sentence what to change.";

const material = (c: AdsCreative, about: string) => [about, "Ad:",
  c.platform, c.text.en, c.text.ar,
  ...Object.entries(c.search ?? {}).map(([k, v]) => `${k}: ${v.join(" | ")}`),
  c.media ? `The client's own ${c.media.kind}, shown with this` : "",
  c.script ? `Script: ${JSON.stringify(c.script)}` : ""]
  .filter(Boolean).join("\n");

export type AdsSignRun = { records: JobEnv["records"]; client: string;
  order: string; signer: AdsSigner; now: () => string };

/** The files the signer looks at: the door sends a still as the picture
 * itself and a film as the watcher's report on that file (its hash). A
 * film that is no file here (a link, a description) cannot be seen. A
 * reference names its bytes, so a swapped file is a new signature. */
async function seenOf(o: AdsSignRun, c: AdsCreative) {
  if (c.film || c.picture?.kind === "video") {
    throw new Error(`the ${c.platform} ad has no signature: its film is `
      + "not a file the watcher has reported on");
  }
  const still = c.picture?.kind === "still" ? c.picture.file : undefined;
  const refs = [...new Set([c.media?.file, still])]
    .filter((r): r is string => !!r);
  return Promise.all(refs.map(async (ref) => ({
    name: ref.split("/").at(-1)!,
    bytes: await o.signer.file(o.client, ref) })));
}
type Seen = Awaited<ReturnType<typeof seenOf>>;

/** One reading of a seat; a reading that failed signs nothing. */
async function reading(o: AdsSignRun, seat: string, question: string,
  text: string, files: Seen) {
  const r = await o.signer.read(seat)({ role: seat, question,
    material: text, files });
  if (r.verdict === "failed") {
    throw new Error(`${seat} gave no reading: the ad has no signature: `
      + r.why);
  }
  return { yes: r.verdict === "clear", words: r.why };
}

const seatsOf = (o: AdsSignRun, files: Seen): MarketingTalkSeats => {
  const history = (t: MarketingTalk) => (t.turns ?? [])
    .map((x) => `${x.by} ${x.kind}: ${x.text}`).join("\n");
  return {
    rule: async (t) => {
      const r = await reading(o, t.ruler!, "You are the manager above the "
        + "writer and the creative director of a paid ad. Say clear if it "
        + "stands as last written, stop if not, and why.", history(t),
      files);
      return { stands: r.yes, words: r.words };
    },
    have: async (who, t) => {
      const r = await reading(o, who, "The manager has ruled. Say clear if "
        + "you accept it, stop if not, and what you accept.", history(t),
      files);
      return { confirmed: r.yes, words: r.words };
    },
  };
};

const file = (o: AdsSignRun, c: AdsCreative, by: string, words: string) =>
  o.records.put(ADS_SIGNED, adSignKey(o.client, o.order, c),
    { by, words, at: o.now() } satisfies AdsSignature);

/** The signer's one reading of an ad whose words are not ours to mend
 * (the client's own change): signed, or why not. */
export async function signAsWritten(o: AdsSignRun, c: AdsCreative):
  Promise<string | null> {
  const files = await seenOf(o, c);
  const r = await reading(o, SIGNER, QUESTION, material(c,
    await o.signer.about(o.client, o.order)), files);
  if (!r.yes) return r.words;
  await file(o, c, SIGNER, r.words);
  return null;
}

/** One ad to its signature, the writer mending what is refused. */
async function signOne(o: AdsSignRun & { plan: AdsPlan;
  write: CreativeMaker }, made: AdsCreative): Promise<AdsCreative> {
  const from = `${adSignKey(o.client, o.order, made)}/signed-as`;
  const done = await o.records.get<AdsCreative>(ADS_SIGNED, from);
  if (done) return done;
  const about = await o.signer.about(o.client, o.order);
  const id = `${o.order}/sign/${made.id}`.slice(-120);
  const shelf = { get: (k: string) =>
    o.records.get<MarketingTalk>(ADS_SIGN_TALKS, k),
  put: (t: MarketingTalk) => o.records.put(ADS_SIGN_TALKS, t.id, t) };
  let ad = made, mended: string | undefined;
  for (;;) {
    const files = await seenOf(o, ad);
    const r = await reading(o, SIGNER, QUESTION, material(ad, about), files);
    const t = await marketingTalkJudged(shelf, { id, client: o.client,
      channel: "return", opener: SIGNER, answerer: WRITER, at: o.now(),
      open: r.yes ? null : r.words, words: r.words, mended },
    seatsOf(o, files));
    const ruled = !r.yes && t?.ruler !== undefined ? t : undefined;
    if (r.yes || ruled?.stands === true) {
      await file(o, ad, ruled?.ruler ?? SIGNER, ruled?.answer ?? r.words);
      await o.records.put(ADS_SIGNED, from, ad);
      return ad;
    }
    if (ruled) {
      throw new Error(`the ${ad.platform} ad has no signature: ${r.words}`);
    }
    const next = (await o.write(o.client, o.order, o.plan,
      { note: r.words, old: ad, from: "reader" }))
      .find((c) => c.id === ad.id);
    if (!next) throw new Error(`the writer gave no new ${ad.platform} ad`);
    ad = next;
    mended = [ad.text.en, ad.text.ar].filter(Boolean).join(" / ");
  }
}

/** Every ad of a plan with its signature; one that gets none stops the
 * run, so the client is not asked. */
export async function signedAds(o: AdsSignRun & { plan: AdsPlan;
  write: CreativeMaker }, ads: AdsCreative[]): Promise<AdsCreative[]> {
  const out: AdsCreative[] = [];
  for (const c of ads) out.push(await signOne(o, c));
  return out;
}
