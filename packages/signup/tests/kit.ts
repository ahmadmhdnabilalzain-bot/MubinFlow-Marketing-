import path from "node:path";
import { fileURLToPath } from "node:url";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import {
  createFlow, loadTexts, scriptedPay, scriptedProof, storeBook,
  tierLinesFrom, type Supplier,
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

export function world() {
  const host = marketingMemoryHost({ start: "2026-12-07T09:00:00.000Z" });
  const t = Date.parse("2026-12-07T09:00:00Z");
  const now = () => new Date(t);
  const proof = scriptedProof(() => t);
  const pay = scriptedPay();
  const book = storeBook(host.ports.store, host.capabilities.billing);
  const texts = loadTexts(path.join(here, "..", "texts"));
  const flow = createFlow({ book, proof: proof.port, pay: pay.port,
    supplier, texts, now, vatBp: 500,
    tier: (n) => (n === "standard" ? standard : null) });
  return { flow, book, proof, pay, texts, supplier, now, host };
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
  const o = await w.flow.choose(c.client, "standard");
  if (!o.ok) throw new Error(o.message);
  return { client: c.client, order: o.order };
}
