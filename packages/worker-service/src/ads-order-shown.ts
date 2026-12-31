// What the ads order shows the client: the maker's ads, checked, and a
// changed ad shown again.
import { requiredScriptReasons } from "@payroll/engine/marketing";
import { changedReady } from "./ads-changed";
import * as say from "./ads-order-texts";
import { queueClientMessage } from "./client-messages";
import type { AdsRun, CreativeState } from "./ads-core";

/** The ads of the plan from the maker, fit to be shown. */
export async function made(r: AdsRun) {
  const shown = await r.p.preview.show(r.client, r.order, r.s.plan!,
    Object.values(r.s.creatives).map((c) => c.creative));
  const bare = r.s.plan!.platforms.filter((x) => !shown.creatives
    .some((c) => c.platform === x.platform));
  if (bare.length > 0) throw new Error("no creatives were made for "
    + bare.map((x) => x.platform).join(", "));
  const bent = shown.creatives.filter((c) =>
    requiredScriptReasons(c.shape, c.script).length > 0);
  if (bent.length > 0) throw new Error("a creative's script fails the "
    + "script check, so the client is not shown it: " + bent.map((c) =>
    `${c.id}: ${requiredScriptReasons(c.shape, c.script)
      .join("; ")}`).join(" | "));
  return shown;
}

/** A changed ad is shown again: its own mail, whose key is returned.
 * The line that promises approval is said only where silence does. */
export async function sayChanged(r: AdsRun, c: CreativeState,
  hours: number | null): Promise<string> {
  const key = `preview/${Date.parse(c.shownAt)}`;
  const said = r.cfg.regulated ? null : hours;
  // an ad that waited was never shown: it has not "changed"
  const words = c.late && c.rounds === 0
    ? say.lateReady(c.creative.platform, said) : changedReady(said);
  await queueClientMessage(r.e, { client: r.client, kind: "stage",
    key: `ads/${r.order}/${key}`, at: r.at, ...words, link: r.s.link! });
  return `ads/${r.order}/${key}`;
}
