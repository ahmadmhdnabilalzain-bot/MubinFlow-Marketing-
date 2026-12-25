// The client approved a film and an address with the words. When the form
// now names another, the ad is written again and approved again, and a
// campaign made on the old one is set aside before anything is started.
import type { AdsRun } from "./ads-core";
import { retire } from "./ads-order-build";

const NOTE = "the film or website address of this ad changed: keep the "
  + "words unless they no longer fit";

export async function relinkedAds(r: AdsRun): Promise<void> {
  const film = r.cfg.form.accounts?.["youtube-film"];
  const site = r.cfg.form.accounts?.["youtube-site"];
  for (const c of Object.values(r.s.creatives)) {
    const { platform } = c.creative;
    if (platform !== "youtube" || c.status === "rewriting"
      || r.s.launched[platform]) continue;
    if (c.creative.film === film && c.creative.site === site) continue;
    Object.assign(c, { status: "rewriting", rounds: c.rounds + 1,
      note: NOTE });
    delete c.how;
    delete r.s.money;
    delete r.s.moneyAsked;
    const built = r.s.built[platform];
    if (built) await retire(r, built.campaignId);
    delete r.s.built[platform];
  }
}
