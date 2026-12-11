// Forms asked for in the kit input: one PDF per kind and edition.
import type { Identity } from "@payroll/marketing-brand-kit";
import { arabicCheck, secretCheck } from "./checks";
import { pdfCheck } from "./file-checks";
import { type FormKind, parseForm, renderForm } from "./forms";
import type { View } from "./gate";
import { titled } from "./kit-html";
import type { Made } from "./kit-print";
import { type DataSheet, KitRefused } from "./types";

export type FormRequest = { kind: FormKind; data: unknown };

const A4_PT: [number, number] = [595.28, 841.89];

const strings = (v: unknown): string[] =>
  typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(strings) :
    v && typeof v === "object" ? Object.values(v).flatMap(strings) : [];

/** Each requested form in each edition: PDF check, Arabic check on
 *  what the client typed, held values kept out. */
export async function formFiles(id: Identity, sheet: DataSheet,
  vs: View[], reqs: FormRequest[], held: string[]): Promise<Made[]> {
  const out: Made[] = [], seen = new Map<string, number>();
  for (const r of reqs) {
    const data = parseForm({ ...(r.data as object), kind: r.kind });
    const n = (seen.get(r.kind) ?? 0) + 1;
    seen.set(r.kind, n);
    for (const v of vs) {
      const name = `form-${r.kind}${n > 1 ? `-${n}` : ""}-${v.lang}`;
      const pdf = await titled(await renderForm({ identity: id, sheet,
        lang: v.lang, data }), `${v.name}: ${r.kind}`, v.name,
      sheet.signed!.on);
      const lines = strings(data);
      out.push({ path: `forms/${name.slice(5)}.pdf`, bytes: pdf, checks: [
        await pdfCheck(name, pdf, 1, ...A4_PT),
        arabicCheck(id, lines), secretCheck(name, lines.join("\n"), held),
      ] });
    }
  }
  if (reqs.length && !out.length) throw new KitRefused(["no edition " +
    "to build the requested forms in"]);
  return out;
}
