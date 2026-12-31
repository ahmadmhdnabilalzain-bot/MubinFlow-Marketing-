// The client's own change to an ad's words (the preview page): the same
// checks as our copywriter's words, the reader of claims included, and
// only before the campaign is made. A change drops the old approval.
import {
  ADS_ORDER_STATE, adWordsWhy, GATE, signAsWritten, type AdsSearchWords,
  type AdsState,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { orderForm } from "./ads-agreed";
import { adsFormStore } from "./ads-form";
import { marketingAdLanguages } from "@payroll/contract";
import { adSigner, panelReadOver } from "./ads-maker";
import { clientAssets } from "./ads-assets";
import { filmReports, type FilmWatch } from "./ads-film-report";
import { filmWatchOf } from "./model-ask";
import { readerOf } from "./model-ask";
import { briefOfBook } from "./social-ports";
import type { Ask } from "./search-doors";
import { actOver, type AdsRecords } from "./ads-doors";

export type AdsWordsIn = { en: string; ar: string;
  search?: AdsSearchWords };
export type AdsEdit = (seat: { client: string; name: string },
  order: string, creative: string, words: AdsWordsIn) =>
  Promise<{ ok: true } | { ok: false; why: string }>;

export function editOver(h: ProdHost, rec: AdsRecords,
  given: Ask | null | undefined, signing?: Ask | null,
  briefs = briefOfBook(h), film?: FilmWatch): AdsEdit {
  return async (seat, order, creative, words) => {
    const s = await rec.get<AdsState>(ADS_ORDER_STATE,
      `${seat.client}/${order}`);
    const c = s?.creatives[creative];
    if (!s || !c) return { ok: false, why: "no such ad" };
    if (s.built[c.creative.platform] || s.money) return { ok: false,
      why: "the campaign is already made, so its words cannot change" };
    if (!!c.creative.search !== !!words.search) return { ok: false,
      why: "not the words of this ad" };
    const brief = await briefs(seat.client, order)
      .catch(() => undefined);
    const form = await orderForm(h,
      await adsFormStore(h.db, h.time.iso).read(order));
    if (!form || form.client !== seat.client) {
      return { ok: false, why: "no such ad" };
    }
    const bad = adWordsWhy(words, brief?.mustNotSay ?? [],
      marketingAdLanguages(form.languages));
    if (bad) return { ok: false, why: bad };
    const read = given !== undefined ? given : await readerOf(process.env,
      { job: "INT-ads-readers", capEnv: "MARKETING_ADS_READ_CAP_USD",
        channel: "reader-panel", service: "paid-social" })
      .catch(() => null);
    if (!read) return { ok: false, why: "your words could not be checked "
      + "just now; please try again" };
    const said = await panelReadOver(read)({ role: "", question:
      GATE.question, material: [words.en, words.ar,
      ...Object.values(words.search ?? {}).flat()].filter(Boolean)
        .join("\n") });
    if (said.verdict !== "clear") return { ok: false,
      why: said.why };
    // their words are signed too before they can be approved
    const sign = signing !== undefined ? signing : await readerOf(
      process.env, { job: "INT-ads-readers", channel: "return",
        capEnv: "MARKETING_ADS_READ_CAP_USD", service: "paid-social" })
      .catch(() => null);
    if (!sign) return { ok: false, why: "your words could not be checked "
      + "just now; please try again" };
    const unsigned = await signAsWritten({ records: rec as never,
      client: seat.client, order,
      signer: adSigner(sign, briefs, clientAssets(h).bytes, filmReports({
        records: rec as never, bytes: clientAssets(h).bytes,
        watch: film ?? filmWatchOf(process.env, { job: "INT-ads-films",
          capEnv: "MARKETING_ADS_FILM_CAP_USD",
          service: "paid-social" }) })),
      now: h.time.iso }, { ...c.creative,
      text: { en: words.en, ar: words.ar },
      ...(words.search ? { search: words.search } : {}) });
    if (unsigned) return { ok: false, why: unsigned };
    return actOver(rec, h.time.iso(), seat, order,
      { kind: "edit", creative, ...words });
  };
}
