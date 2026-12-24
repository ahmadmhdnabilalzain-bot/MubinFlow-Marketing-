// The host's reader of a regulated ad's words against the law pages,
// and the managing director's other road. Absent where no model door
// is: the ad is then held, never passed.
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { AdLawAsk, AdLawPort, AdLawVerdict }
  from "@payroll/marketing-worker-service";
import { askOf, readerOf, REPO } from "./model-ask";

type Law = { readAd: (q: AdLawAsk, ask: unknown) =>
  Promise<AdLawVerdict> };

export async function adLawOver(env: Record<string, string | undefined>):
Promise<AdLawPort | undefined> {
  const o = { job: "INT-ads-law", capEnv: "MARKETING_ADS_LAW_CAP_USD" };
  const read = await readerOf(env, o).catch(() => null);
  const seat = await askOf(env, { ...o, service: "paid-social" })
    .catch(() => null);
  if (!read || !seat) return undefined;
  const law = await import(pathToFileURL(path.join(REPO,
    "tools/lib/ad-law.mjs")).href) as Law;
  return { read: (q) => law.readAd(q, read),
    road: (q) => seat({ role: "managing-director", system: "An ad was "
      + "refused under UAE advertising law. In two sentences, give the "
      + "writer a different road that says what the business offers "
      + "without it. No claim that a regulator accepted anything.",
    task: JSON.stringify({ words: q.words, reasons: q.reasons }) }) };
}
