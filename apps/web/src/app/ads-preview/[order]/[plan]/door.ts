// The ads preview's door to the host (LEDGER 4un): the page's reader
// and the one function that writes the client's acts, loaded by file
// address like the connect page's door.
import { pathToFileURL } from "node:url";
import { config, kit } from "../../../../server/host";
import { adsShown, jobTalkShut } from "../../../../server/talk-shut";
import { loadServer } from "../../../../server/load";

const FILE = "../../../../packages/host-prod/src/ads-doors.ts";
export type AdsView = { plan: { id: string; totalAed: number;
  startDate: string; wholeUae?: boolean; platforms: { platform: string;
    dailyAed: number; days: number; totalAed: number }[] };
creatives: { id: string; platform: string; text: { en: string; ar: string };
  search?: AdsSearch; media?: { kind: "image" | "video"; file: string };
  status: string; left: number; mark: string; changing: boolean;
  /** No longer what was approved. */
  moved?: true;
  film?: string;
  /** Why words the client filed for this ad were not taken. */
  refused?: string }[];
/** What the page shows of the ads, where one has media. */
moneyMark?: string;
moneyAsked: boolean;
moneyApproved: boolean };
export type AdsSearch = { keywords: string[]; headlines: string[];
  descriptions: string[] };
export type AdsWords = { en: string; ar: string; search?: AdsSearch };
export type AdsAct = { kind: "approve-creative"; creative: string;
  shown: string }
  | { kind: "revise"; creative: string; note: string }
  | { kind: "approve-money"; plan: string; totalAed: number;
    shown?: string };
type Words = { en: string; ar: string };
export type CauseView = { closed: boolean; lines: Record<"title"
  | "lead" | "about" | "all" | "note" | "send" | "saved" | "filed"
  | "liftTitle" | "liftSince" | "liftWhere" | "liftWhy" | "liftButton"
  | "liftNote" | "liftSaved" | "liftOther", Words>;
paused: { alarm: string; since: string; others: boolean;
  names: Words }[];
filed: { id: string; at: string; about: string; words: string }[] };
export type CauseInput = { about: string; words: string };
type Door = {
  liftAds(h: unknown, seat: { client: string; name: string }, o: string,
    alarm: string): Promise<{ ok: true } | { ok: false; why: string }>;
  adsCauseView(h: unknown, c: string, o: string): Promise<CauseView>;
  fileAdsCause(h: unknown, seat: { client: string; name: string },
    o: string, a: CauseInput): Promise<{ ok: true } | { ok: false;
    why: string }>;
  adsViewOf(h: unknown, c: string, o: string, p: string):
  Promise<AdsView | null>;
  actAds(h: unknown, seat: { client: string; name: string }, o: string,
    a: AdsAct): Promise<{ ok: true } | { ok: false; why: string }>;
  adsDoorsOf?(h: unknown): Promise<{ edit(s: { client: string;
    name: string }, o: string, creative: string, w: AdsWords):
    Promise<{ ok: true } | { ok: false; why: string }> }>;
};

/** The door and the host it works on; null when the host is not prod.
 * A run folder that names `MARKETING_ADS_FIXTURE` (never in production:
 * the configuration refuses it) walks the screen over that module's
 * recorded records, the same view and act code on other records. */
export async function adsDoor() {
  const fixture = process.env["MARKETING_ADS_FIXTURE"];
  config();
  const prod = fixture ? {} : (await kit()).prod;
  if (!prod) return null;
  const m = fixture ? await import(/* webpackIgnore: true */
    /* turbopackIgnore: true */ pathToFileURL(fixture).href) as Door
    : await loadServer<Door>(FILE);
  // the door asks about talks, for the page and for its buttons alike
  const store = async () => (await kit()).ports.store;
  return { view: async (c: string, o: string, p: string):
  Promise<(AdsView & { finishing?: true }) | null> => {
    const got = await m.adsViewOf(prod, c, o, p);
    if (!got) return null;
    const { held, view } = await adsShown(await store(), c, o, got);
    return held ? { ...view, finishing: true } : view;
  },
  act: async (s: { client: string; name: string }, o: string, a: AdsAct) =>
    // a new yes waits while a talk about the order is open
    a.kind !== "revise" && await jobTalkShut(await store(), s.client, o)
      ? { ok: false as const, why: "finishing" } : m.actAds(prod, s, o, a),
  edit: async (s: { client: string; name: string }, o: string,
    creative: string, w: AdsWords) => m.adsDoorsOf
    ? (await m.adsDoorsOf(prod)).edit(s, o, creative, w)
    : { ok: false as const, why: "" },
  causes: (c: string, o: string) => m.adsCauseView(prod, c, o),
  lift: (s: { client: string; name: string }, o: string, alarm: string) =>
    m.liftAds(prod, s, o, alarm),
  cause: (s: { client: string; name: string }, o: string, a: CauseInput) =>
    m.fileAdsCause(prod, s, o, a) };
}
