// One build asked of a campaign writer. An end that is not known (no
// answer, or the writer cannot tell) is never sent again by itself: only
// a writer that looks first is called again, at most as often as any
// silent one (LEDGER 4un, 5di).
import { askOf, heard, keepAsks, mayAsk, noAnswer } from "./ads-asks";
import type { AdsRun } from "./ads-core";
import type {
  AdsBuildAnswer, AdsCampaignPort, AdsPlatformPlan,
} from "./ads-ports";

const NO_END = "a build was sent and no answer came: it may or may not "
  + "have been made. Look in the ad account";

/** The writer's own call, with the plan's line and its approved ads. */
function call(r: AdsRun, w: AdsCampaignPort, pp: AdsPlatformPlan,
  goOn: boolean) {
  const n = r.s.remakes?.[pp.platform];
  return w.build(r.client, r.order, { ...pp,
    ...(n ? { remake: n } : {}), ...(goOn ? { goOn: true as const } : {}),
    startDate: r.s.plan!.startDate, accountRef: r.s.linked.find((l) =>
      l.platform === pp.platform && l.accountId === pp.adAccountId)
      ?.adAccountId ?? "" }, Object.values(r.s.creatives)
    .filter((c) => c.creative.platform === pp.platform).map((c) => ({
      ...c.creative, ...(c.print ? { print: c.print } : {}) })));
}

/** Null where no end of the build is known. */
export async function sent(r: AdsRun, w: AdsCampaignPort,
  pp: AdsPlatformPlan): Promise<AdsBuildAnswer | null> {
  const place = `build-${pp.platform}`;
  const may = await mayAsk(r, place);
  if (may === "held") return null;
  if (r.s.asks?.[place]?.sent && may !== "goOn" && !w.looksFirst) {
    await noAnswer(r, place, NO_END, true);
    return null;
  }
  // kept before anything is sent: a run that dies leaves its trace
  askOf(r, place).sent = true;
  await keepAsks(r);
  let a: AdsBuildAnswer;
  try {
    a = await call(r, w, pp, may === "goOn");
  } catch (e) {
    await noAnswer(r, place, `${NO_END} (${(e as Error).message})`,
      !w.looksFirst);
    // a writer that looks first is tried again: the step counts it
    if (w.looksFirst && !r.s.asks![place]!.row) throw e;
    return null;
  }
  // the writer looked and could not tell
  if (!a.ok && a.mend === "unknown") await noAnswer(r, place, a.why, true);
  else await heard(r, place);
  return a;
}

/** A platform that left the plan has nothing to be asked about. */
export async function dropAsks(r: AdsRun) {
  for (const place of Object.keys(r.s.asks ?? {})) {
    if (place.startsWith("build-") && !r.s.plan!.platforms.some((p) =>
      `build-${p.platform}` === place)) await heard(r, place);
  }
}
