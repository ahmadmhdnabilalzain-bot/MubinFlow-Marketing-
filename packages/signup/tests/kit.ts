import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  createFlow, loadTexts, memoryBook, scriptedPay, scriptedProof,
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
  let t = Date.parse("2026-12-07T09:00:00Z");
  const now = () => new Date(t);
  const proof = scriptedProof(() => t);
  const pay = scriptedPay();
  const book = memoryBook();
  const texts = loadTexts(path.join(here, "..", "texts"));
  const flow = createFlow({ book, proof: proof.port, pay: pay.port,
    supplier, texts, now, vatBp: 500,
    tier: (n) => (n === "standard" ? standard : null) });
  const advance = (ms: number) => { t += ms; };
  return { flow, book, proof, pay, texts, supplier, now, advance };
}

/** A new client signed up and holding an order for this month. */
export async function signedUp(w: ReturnType<typeof world>) {
  const s = await w.flow.start("Owner@Example.test");
  if (!s.ok) throw new Error(s.message);
  const code = w.proof.sent.at(-1)!.code;
  await w.flow.confirm(s.proof, code);
  const c = w.flow.complete({ email: "owner@example.test",
    business: "Rimal Cafe", terms: w.texts.terms.version,
    privacy: w.texts.privacy.version });
  if (!c.ok) throw new Error(c.message);
  const o = w.flow.choose(c.client.id, "standard");
  if (!o.ok) throw new Error(o.message);
  return { client: c.client, period: o.period };
}
