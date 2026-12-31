// The creative director's signature on an ad (org/artifacts.json: who
// signs copy-deliverable), after the blind reader and before the client
// is asked. A refusal is a talk with the copywriter (the `return`
// channel of org/talk-channels.json): three rounds, then the seat above.
import { createHash } from "node:crypto";
import { marketingRuling } from "@payroll/contract/ruling";
import { MARKETING_RULING_STANDS as STANDS } from "@payroll/contract";
import {
  marketingSeenText, marketingTalkJudged, type MarketingSeen,
  type MarketingTalk, type MarketingTalkSeats,
} from "@payroll/engine/marketing";
import { marketingJobSeen } from "@payroll/marketing/marketing";
import type { AdsFilled } from "./ads-talk";
import type { PanelRead } from "./ads-preflight";
import { NO_FILE } from "./ads-waits";
import type { AdsCreative, AdsPlan } from "./ads-ports";
import type { CreativeMaker } from "./ads-preview";
import type { JobEnv } from "./jobs";

export const ADS_SIGNED = "ads-signed";
export const ADS_SIGN_TALKS = "ads-sign-talk";
const SIGNER = "creative-director", WRITER = "copywriter";

/** A film an ad plays, as the client's own file of it: a film behind a
 * link is never watched through the link. */
export type AdsFilm = { file: string };
/** The watcher's report on a film, sent to the model door with the
 * film's bytes; or why there is none yet. */
export type AdsReport = { waits: string }
  | { note: unknown; bytes: Uint8Array };

export type AdsSigner = {
  /** One reading by the model of a seat. */
  read: (seat: string) => PanelRead;
  /** The brief, the client's words and the examples they named. */
  about: (client: string, order: string) => Promise<string>;
  /** The bytes of a file of the client's, by its reference. */
  file: (client: string, ref: string) => Promise<Uint8Array>;
  report: (client: string, order: string, film: AdsFilm) =>
    Promise<AdsReport>;
};

/** An ad that cannot be seen yet: it waits, the others go on. */
class AdsWaits extends Error {}
export type AdsSignature = { by: string; words: string; at: string };

/** What the signature covers: everything of the ad a person would see. */
export const adSignKey = (client: string, order: string,
  c: AdsCreative) => `${client}/${order}/${c.id}/${createHash("sha256")
  .update(JSON.stringify([c.text.en, c.text.ar, c.search ?? null,
    c.picture ?? null, c.media ?? null, c.film ?? null, c.script ?? null,
    c.filmFile ?? null]))
  .digest("hex").slice(0, 24)}`;

const QUESTION = "You sign this ad before the client sees it. Read all of "
  + "it against the brief, the client's words and the examples: never "
  + "copied, ours above it. Say clear to sign; stop or unsure when not, "
  + "and in full what to change.";

const material = (c: AdsCreative, about: string) => [about, "Ad:",
  c.platform, c.text.en, c.text.ar,
  ...Object.entries(c.search ?? {}).map(([k, v]) => `${k}: ${v.join(" | ")}`),
  c.media ? `The client's own ${c.media.kind}, shown with this` : "",
  c.script ? `Script: ${JSON.stringify(c.script)}` : ""]
  .filter(Boolean).join("\n");

export type AdsSignRun = { records: JobEnv["records"]; client: string;
  order: string; signer: AdsSigner; now: () => string };

const filmsOf = (c: AdsCreative): AdsFilm[] => {
  if (c.film && !c.filmFile) throw new AdsWaits(NO_FILE);
  return [...(c.filmFile ? [{ file: c.filmFile }] : []),
    ...(c.media?.kind === "video" ? [{ file: c.media.file }] : [])];
};

type Seen = { files: { name: string; bytes: Uint8Array; note?: unknown }[] };
const nameOf = (ref: string) => ref.split("/").at(-1)!;

/** What the signer looks at: the door sends a still as the picture
 * itself and a film file as the watcher's report on those bytes. No
 * report: the ad waits. A reference names its bytes, so a swapped file
 * is a new signature. */
async function seenOf(o: AdsSignRun, c: AdsCreative): Promise<Seen> {
  if (c.picture?.kind === "video") {
    throw new AdsWaits("the ad's film is only described: there is no film "
      + "to watch");
  }
  const seen: Seen = { files: [] };
  for (const film of filmsOf(c)) {
    const r = await o.signer.report(o.client, o.order, film);
    if ("waits" in r) throw new AdsWaits(r.waits);
    seen.files.push({ name: nameOf(film.file), bytes: r.bytes,
      note: r.note });
  }
  const stills = new Set([c.media?.kind === "image" ? c.media.file : "",
    c.picture?.kind === "still" ? c.picture.file : ""].filter(Boolean));
  for (const ref of stills) {
    seen.files.push({ name: nameOf(ref),
      bytes: await o.signer.file(o.client, ref) });
  }
  return seen;
}

/** One reading of a seat; a reading that failed signs nothing. */
async function reading(o: AdsSignRun, seat: string, question: string,
  text: string, files: Seen["files"]) {
  const r = await o.signer.read(seat)({ role: seat, question,
    material: text, files });
  if (r.verdict === "failed") {
    throw new Error(`${seat} gave no reading: the ad has no signature: `
      + r.why);
  }
  return { yes: r.verdict === "clear", words: r.why, points: r.points };
}

const seatsOf = (o: Signing, { files }: Seen,
  work: string): MarketingTalkSeats => {
  const history = (t: MarketingTalk) => (t.turns ?? [])
    .map((x) => `${x.by} ${x.kind}: ${x.text}`).join("\n");
  const cased = (t: MarketingTalk, seen?: MarketingSeen) =>
    `${marketingSeenText(seen!)}\nThe talk:\n${history(t)}`;
  return {
    seen: async () => marketingJobSeen(o.store, o.client, o.order, work,
      undefined, await o.form(o.order)),
    rule: marketingRuling(async (t: MarketingTalk,
      seen?: MarketingSeen) => {
      const r = await reading(o, t.ruler!, "You are the manager above the "
        + "writer and the creative director of a paid ad. Say clear if it "
        + "stands as last written, stop if not, and why.", cased(t, seen),
      files);
      return { stands: r.yes, words: r.words, points: r.points };
    }),
    takeBack: marketingRuling(async (t: MarketingTalk, q: string,
      seen?: MarketingSeen) => {
      const r = await reading(o, t.ruler!, `${q} Say clear to take your `
        + "ruling back, stop if not, and why.", cased(t, seen), files);
      return { takeBack: r.yes, words: r.words, points: r.points };
    }),
    have: async (who, t) => {
      const r = await reading(o, who, `The manager has ruled. ${STANDS} `
        + "Say clear with what you now do; stop only to ask that thing.", 
        history(t), files);
      return { confirmed: r.yes, words: r.words, points: r.points };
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
  try {
    const seen = await seenOf(o, c);
    const r = await reading(o, SIGNER, QUESTION, material(c,
      await o.signer.about(o.client, o.order)), seen.files);
    if (!r.yes) return r.words;
    await file(o, c, SIGNER, r.words);
    return null;
  } catch (e) {
    if (e instanceof AdsWaits) return e.message;
    throw e;
  }
}

/** The signing talk's shelf: one run alone gets a claim. */
const shelfOf = (o: AdsSignRun) => ({
  get: (k: string) => o.records.get<MarketingTalk>(ADS_SIGN_TALKS, k),
  put: (t: MarketingTalk) => o.records.put(ADS_SIGN_TALKS, t.id, t),
  claim: async (k: string) => {
    const key = `${o.client}/claim/${k}`;
    if (!o.records.change) {
      if (await o.records.get(ADS_SIGN_TALKS, key)) return false;
      await o.records.put(ADS_SIGN_TALKS, key, { at: o.now() });
      return true;
    }
    let mine = false;
    await o.records.change<{ at: string }>(ADS_SIGN_TALKS, key, (had) => {
      mine = had === undefined;
      return mine ? { at: o.now() } : undefined;
    });
    return mine;
  },
});

/** A signing that can go up: `store` and `form` hold the manager's case. */
type Signing = AdsSignRun & { plan: AdsPlan; write: CreativeMaker;
  store: Parameters<typeof marketingJobSeen>[0]; form: AdsFilled };

/** One ad to its signature, the writer mending what is refused. */
async function signOne(o: Signing, made: AdsCreative):
  Promise<AdsCreative> {
  const from = `${adSignKey(o.client, o.order, made)}/signed-as`;
  const done = await o.records.get<AdsCreative>(ADS_SIGNED, from);
  if (done) return done;
  const about = await o.signer.about(o.client, o.order);
  const id = `${o.order}/sign/${made.id}`.slice(-120);
  const shelf = shelfOf(o);
  let ad = made, mended: string | undefined;
  for (;;) {
    const seen = await seenOf(o, ad);
    const r = await reading(o, SIGNER, QUESTION, material(ad, about),
      seen.files);
    const t = await marketingTalkJudged(shelf, { id, client: o.client,
      channel: "return", opener: SIGNER, answerer: WRITER, at: o.now(),
      open: r.yes ? null : r.words, words: r.words, mended },
    seatsOf(o, seen, material(ad, about)));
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


/** One ad signed, or marked as waiting with the plain reason. */
export async function signedAd(o: Signing, given: AdsCreative):
  Promise<AdsCreative> {
  const { waiting: _, ...made } = given;
  try { return await signOne(o, made); }
  catch (e) {
    if (e instanceof AdsWaits) return { ...made, waiting: e.message };
    throw e;
  }
}

/** Every ad of a plan: signed, or waiting. A refusal that stands stops
 * the run, so the client is not asked. */
export async function signedAds(o: Signing, ads: AdsCreative[]):
  Promise<AdsCreative[]> {
  const out: AdsCreative[] = [];
  for (const c of ads) out.push(await signedAd(o, c));
  return out;
}
