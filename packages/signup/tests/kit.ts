import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  marketingFixture, marketingMemoryHost,
} from "@payroll/marketing/marketing";
import {
  createFlow, loadTexts, scriptedPay, scriptedProof, storeBook,
  storeStudyFee, storeTiers, tierLinesFrom, type Supplier,
} from "../src";

const here = path.dirname(fileURLToPath(import.meta.url));
export const supplier: Supplier = { issuer: "operator-own",
  tradeName: "Example Agency LLC", address: "Placeholder address",
  contact: "placeholder@example.test", taxNumber: "100000000000003",
  placeholder: true };

export const standard = tierLinesFrom({
  tier: "standard", monthlyBoosting: "400.00",
  plan: [
    { platform: "instagram", kind: "image", presents: "picture-post",
      perWeek: 3, priceEach: "8.03" },
    { platform: "instagram", kind: "short-video", presents: "reel",
      lengthSeconds: 15, perWeek: 2, priceEach: "75.47" }],
  services: [{ service: "search", workId: "search-month",
    name: "Search optimisation", priceMonthly: "137.72" }] })!;
export const BOOSTING_FILS = 40_000;

export function world(opts: { fee?: string } = {}) {
  const host = marketingMemoryHost({ start: "2026-12-07T09:00:00.000Z" });
  const t = Date.parse("2026-12-07T09:00:00Z");
  const now = () => new Date(t);
  const proof = scriptedProof(() => t);
  const pay = scriptedPay();
  const book = storeBook(host.ports.store, host.capabilities.billing);
  const texts = loadTexts(path.join(here, "..", "texts"));
  const flow = createFlow({ book, proof: proof.port, pay: pay.port,
    supplier, texts, now, vatBp: 500,
    tiers: storeTiers(host.ports.store, now),
    studyFee: storeStudyFee(host.ports.store, supplier.issuer) });
  /** Sets the study fee the operator's record holds (none: unset). */
  const setFee = async (fee: string) => {
    const rec = marketingFixture("operator-settings-record");
    const r = await host.ports.store.create(supplier.issuer,
      "operator-settings", { ...rec, settings: {
        ...(rec.settings as object), studyFee: fee } });
    if (!r.ok) throw new Error(r.message);
  };
  return { flow, book, proof, pay, texts, supplier, now, host, setFee,
    ready: opts.fee ? setFee(opts.fee) : Promise.resolve() };
}

/** A new client signed up and holding an order for this month. */
export async function signedUp(w: ReturnType<typeof world>) {
  const s = await w.flow.start("Owner@Example.test");
  if (!s.ok) throw new Error(s.message);
  await w.flow.confirm(s.proof, w.proof.sent.at(-1)!.code);
  const c = await w.flow.complete({ email: "owner@example.test",
    business: "Rimal Cafe", terms: w.texts.terms.version,
    privacy: w.texts.privacy.version });
  if (!c.ok) throw new Error(c.message);
  await giveRecommendation(w, c.client);
  const o = await w.flow.choose(c.client, "standard");
  if (!o.ok) throw new Error(o.message);
  return { client: c.client, order: o.order };
}

const expand = (v: unknown): unknown => Array.isArray(v) ? v.map(expand)
  : v && typeof v === "object"
    ? ("$lines" in v ? (v as { $lines: string[] }).$lines.join(" ")
      : Object.fromEntries(Object.entries(v).map(([k, x]) =>
        [k, expand(x)])))
    : v;

/** Stores the contract's agency recommendation for a client, as its
 * own: the tier rows an order is made from. */
export async function giveRecommendation(w: ReturnType<typeof world>,
  client: string) {
  const f = expand(JSON.parse(readFileSync(path.join(here, "..", "..",
    "contract", "tests", "fixtures", "marketing",
    "agency-recommendation.json"), "utf8"))) as
    { envelope: object; body: object };
  const env = f.envelope as { reviews: { by: string }[] };
  /** The fixture predates the new order: its reviewer is replaced. */
  const reviews = env.reviews.map((v) => ({ ...v,
    by: v.by === "marketing-strategist" ? "operations-manager" : v.by }));
  const r = await w.host.ports.store.create(client, "document", { client,
    envelope: { ...f.envelope, client, reviews }, body: f.body });
  if (!r.ok) throw new Error(r.message);
}
