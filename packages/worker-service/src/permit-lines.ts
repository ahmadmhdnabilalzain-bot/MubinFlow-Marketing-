// What the client is told about a permit number: from the gated store
// (org/client-arabic/groups/permit.json, LEDGER 4me). Until the group
// passes the Arabic gate the client reads the English in its place.
import {
  marketingClientArabicShown, marketingClientLine,
} from "@payroll/contract";
import { quoted } from "./client-messages";
import type { Words } from "./platform-names";

export function permitLine(key: "form" | "ad" | "post" | "late" | "filed",
  name?: Words): Words {
  const id = `permit.${key}`;
  const e = marketingClientLine(id,
    name ? { name: quoted(name.en) } : {});
  return { en: e.en, ar: marketingClientArabicShown("permit")
    ? marketingClientLine(id, name ? { name: quoted(name.ar) } : {}).ar
    : e.en };
}
