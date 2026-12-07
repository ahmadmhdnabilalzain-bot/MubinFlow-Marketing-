// The sign-up service of the product, over the production host: the
// same joins the application makes (`apps/web` signup-world), with
// the provider's pages scripted (the e-mail proof, the payment).
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  createFlow, handleCallback, loadTexts, maySpend,
  scriptedProof, storeBook, storeStudyFee, storeTiers, type Supplier,
} from "@payroll/marketing-signup";
import type { World } from "./world";

const here = path.dirname(fileURLToPath(import.meta.url));

export const SUPPLIER: Supplier = { issuer: "operator-own",
  tradeName: "Example Agency LLC", address: "Placeholder address",
  contact: "placeholder@example.test", taxNumber: "100000000000003",
  placeholder: true };

export async function openSignup(w: World) {
  const now = () => new Date(w.time.ms());
  const proof = scriptedProof(() => w.time.ms());
  const chosen = await w.h.vendors.pay();
  const book = storeBook(w.ports.store, w.h.capabilities.billing);
  const texts = loadTexts(path.join(here, "../../signup/texts"));
  const flow = createFlow({ book, proof: proof.port, pay: chosen.port,
    supplier: SUPPLIER, texts, now, vatBp: 500,
    tiers: storeTiers(w.ports.store, now),
    studyFee: storeStudyFee(w.ports.store, SUPPLIER.issuer) });
  const callback = (body: string, sig: string) => handleCallback({ book,
    pay: chosen.port, supplier: SUPPLIER, now }, body, sig);
  w.hooks.callback = async (b, s) => {
    const r = await callback(b, s);
    return { ok: r.ok, ...(r.ok ? {} : { message: String((r as any).code) }) };
  };
  return { flow, book, proof, texts, provider: chosen.name, pay: chosen.port,
    spend: (client: string, month: string) => maySpend(book, client, month),
    callback };
}
export type SignupWorld = Awaited<ReturnType<typeof openSignup>>;
