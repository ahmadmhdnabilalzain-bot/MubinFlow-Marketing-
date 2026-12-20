// The issuer of invoices (LEDGER 4vk, 4ru, 4io): the company's own
// published details. It is not VAT registered, so no tax number is
// held. The contact e-mail comes from MARKETING_INVOICE_CONTACT; until
// it is set no contact line shows and the issuer stays marked
// as incomplete.
import type { Supplier } from "@payroll/marketing-signup";

export function supplierOf(env: NodeJS.ProcessEnv): Supplier {
  const contact = env["MARKETING_INVOICE_CONTACT"]?.trim();
  return { issuer: "operator-own",
    tradeName: "QuotesDone Technologies",
    nameAr: "كوتس دن للتكنولوجيا",
    address: "Dubai, United Arab Emirates",
    licence: "DET Dubai Trader Licence No. 1633275",
    ...(contact ? { contact } : {}),
    placeholder: !contact };
}
