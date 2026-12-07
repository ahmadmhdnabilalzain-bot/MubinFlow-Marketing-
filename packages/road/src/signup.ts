// The sign-up service of the product, over the production host: the
// same joins the application makes (`apps/web` signup-world), with
// the provider's pages scripted (the e-mail proof, the payment).
import path from "node:path";
import { fileURLToPath } from "node:url";
import { choosePay } from "@payroll/marketing-pay-stripe";
import {
  createFlow, handleCallback, loadTexts, maySpend, scriptedPay,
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
  const scripted = scriptedPay("scripted-secret");
  const chosen = await choosePay({ secrets: w.ports.secrets,
    adapter: w.h.capabilities.adapter, holder: "operator" }, scripted.port);
  const book = storeBook(w.ports.store, w.h.capabilities.billing);
  const texts = loadTexts(path.join(here, "../../signup/texts"));
  const flow = createFlow({ book, proof: proof.port, pay: chosen.port,
    supplier: SUPPLIER, texts, now, vatBp: 500,
    tiers: storeTiers(w.ports.store, now),
    studyFee: storeStudyFee(w.ports.store, SUPPLIER.issuer) });
  return { flow, book, proof, texts, provider: chosen.name, scripted,
    spend: (client: string, month: string) => maySpend(book, client, month),
    callback: (body: string, sig: string) => handleCallback({ book,
      pay: chosen.port, supplier: SUPPLIER, now }, body, sig) };
}
export type SignupWorld = Awaited<ReturnType<typeof openSignup>>;
