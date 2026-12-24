// The host's reader of a regulated ad's words against the law pages,
// and the managing director's other road. Absent where no model door
// is: the ad is then held, never passed.
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { AdLawAsk, AdLawPort, AdLawVerdict }
  from "@payroll/marketing-worker-service";
import { askOf, readerOf, REPO } from "./model-ask";

type Ask = AdLawAsk & { sectors?: string[] };
type Law = { readAds: (q: { sectors: string[]; ads: AdLawAsk[] },
  ask: unknown) => Promise<AdLawVerdict[]> };
/** The sector ids of a client, so only those law pages are read. */
export type SectorsOf = (client: string) => Promise<string[]>;

type Profiles = { get(client: string, kind: "profile", id: string):
  Promise<{ ok: boolean; record?: unknown }> };
export const sectorsIn = (store: Profiles): SectorsOf => async (c) => {
  const p = await store.get(c, "profile", c);
  return (p.record as { regulated?: { sectors?: string[] } } | undefined)
    ?.regulated?.sectors ?? [];
};

const keyOf = (q: Ask) =>
  JSON.stringify([q.client, q.platform, q.words]);

/** One reading for all the ads given; `read` answers from it once, and
 * reads alone what was not in it. */
function portOf(law: Law, ask: unknown, sectorsOf?: SectorsOf) {
  const primed = new Map<string, AdLawVerdict>();
  const all = async (ads: AdLawAsk[]) => law.readAds({ ads,
    sectors: ads.every((a) => a.general) ? ["general"]
      : await sectorsOf?.(ads[0]!.client).catch(() => []) ?? [] },
  ask);
  return {
    prime: async (ads: AdLawAsk[]) => {
      if (ads.length === 0) return;
      const got = await all(ads);
      ads.forEach((q, i) => primed.set(keyOf(q), got[i]!));
    },
    read: async (q: AdLawAsk) => {
      const had = primed.get(keyOf(q));
      primed.delete(keyOf(q));
      return had ?? (await all([q]))[0]!;
    } };
}

export async function adLawOver(env: Record<string, string | undefined>,
  service = "paid-social", sectorsOf?: SectorsOf):
  Promise<AdLawPort | undefined> {
  const o = { job: "INT-ads-law", capEnv: "MARKETING_ADS_LAW_CAP_USD",
    service };
  const read = await readerOf(env, o).catch(() => null);
  const seat = await askOf(env, o).catch(() => null);
  if (!read || !seat) return undefined;
  const law = await import(pathToFileURL(path.join(REPO,
    "tools/lib/ad-law.mjs")).href) as Law;
  return { ...portOf(law, read, sectorsOf),
    road: (q) => seat({ role: "managing-director", system: "An ad was "
      + "refused under UAE advertising law. In two sentences, give the "
      + "writer a different road that says what the business offers "
      + "without it. No claim that a regulator accepted anything.",
    task: JSON.stringify({ words: q.words, reasons: q.reasons }) }) };
}

/** The same port, joined at its first reading; with no model door the
 * reading throws, so the post is held and never passed. */
export function lawWhenAsked(env: Record<string, string | undefined>,
  service: string, sectorsOf?: SectorsOf): AdLawPort {
  let made: Promise<AdLawPort | undefined> | undefined;
  const port = async () => {
    const p = await (made ??= adLawOver(env, service, sectorsOf));
    if (!p) throw new Error("the ad-law reading is not joined");
    return p;
  };
  return { prime: async (ads) => (await port()).prime?.(ads),
    read: async (q) => (await port()).read(q),
    road: async (q) => (await port()).road(q) };
}
