// A Google Wallet pass as unsigned claims: a generic class and one
// generic object per person. The save link is a token signed with the
// client's issuer service account (wallet-port.ts); the claims are
// the part the agency can make and check without it. Issuer and
// account names are placeholders until the client supplies theirs.
import type { Identity } from "@payroll/marketing-brand-kit";
import type { View } from "./gate";
import { type Words, colours, factsOf, labelsOf, passVcard }
  from "./wallet-parts";

export const ISSUER_PENDING = "ISSUER_ID_PENDING";
export const ACCOUNT_PENDING = "SERVICE_ACCOUNT_PENDING";

const tr = (w: Words) => ({ defaultValue: { language: "en", value: w.en },
  ...(w.ar ? { translatedValues: [{ language: "ar", value: w.ar }] } : {}) });

function modules(f: ReturnType<typeof factsOf>, ar: boolean) {
  const ls = Object.fromEntries(labelsOf(ar).map((l) => [l.k, l]));
  const text = (k: string, value: string) =>
    ({ id: k, header: ls[k]!.en, body: value });
  return [text("phone", f.phone), text("email", f.email),
    ...(f.web ? [text("web", f.web)] : []),
    ...(f.address ? [text("address", f.address.en)] : []),
    text("about", f.about.en)];
}

/** The class and the object of one person, ids built from `issuer`. */
export function googleClaims(id: Identity, en: View, ar: View | undefined,
  i: number, logoUrl?: string, issuer = ISSUER_PENDING,
  account = ACCOUNT_PENDING): object {
  const f = factsOf(en, ar, i), c = colours(id);
  const classId = `${issuer}.${id.slug}-card`;
  const object = { id: `${issuer}.${id.slug}-${i + 1}`, classId,
    state: "ACTIVE", cardTitle: tr(f.org), header: tr(f.name),
    subheader: tr(f.title), hexBackgroundColor: c.bg,
    barcode: { type: "QR_CODE", value: passVcard(en, ar, i),
      alternateText: f.name.en },
    textModulesData: modules(f, !!ar),
    ...(f.web ? { linksModuleData: { uris: [{ uri: f.web,
      description: f.org.en, id: "web" }] } } : {}),
    ...(logoUrl ? { logo: { sourceUri: { uri: logoUrl },
      contentDescription: tr(f.org) } } : {}) };
  return { iss: account, aud: "google", typ: "savetowallet", origins: [],
    payload: { genericClasses: [{ id: classId }], genericObjects: [object] } };
}
