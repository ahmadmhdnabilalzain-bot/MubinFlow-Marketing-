// What the client reads in the zip and in the message that carries it
// (LEDGER 4qt). Plain words, English and Arabic, UAE only; nothing
// here offers to host the site: the client's own host holds it. The
// Arabic is read from the gated store (LEDGER 4me); until its record
// passes, the zip carries the English only.
import {
  marketingClientArabicShown, marketingClientLine,
  marketingClientLineHeld,
} from "@payroll/contract";
export type ZipFile = { path: string; bytes: number };

const line = (k: string) => marketingClientLine(`zip.${k}`);
const PACK_KEYS = ["pack-line", "inside", "pack-site", "pack-guide",
  "pack-reports", "readme", "pack-upload"];

/** README.txt: the line in both languages and what is inside. Arabic
 * only once every line has passed its gate (4me, 4wa). */
export function marketingZipReadme(name: string,
  files: readonly ZipFile[]): string {
  const list = files.map((f) => `  ${f.path}`).join("\n");
  const said = (l: "en" | "ar") => {
    const [first, inside, ...rest] = PACK_KEYS.map((k) => line(k)[l]);
    const upload = rest.pop() as string;
    return { first: first as string, items: [inside as string,
      ...rest.map((r) => `  ${r}`)], upload };
  };
  const e = said("en");
  const english = [`${name}`, "", e.first, "", ...e.items, "", "Files:",
    list, "", e.upload, ""];
  const held = PACK_KEYS.some((k) => marketingClientLineHeld(`zip.${k}`));
  if (!marketingClientArabicShown("zip") || held) return english.join("\n");
  const a = said("ar");
  return [...english, "=".repeat(40), "", a.first, "", ...a.items, "",
    a.upload, ""].join("\n");
}

/** The message that carries the download. */
export function marketingDeliveryText(name: string) {
  const inside = line("pack-line");
  return {
    en: marketingClientLine("zip.delivery", { name, line: inside.en }).en,
    ar: marketingClientLine("zip.delivery", { name, line: inside.ar }).ar };
}

/** A friendly reminder that offers help with the link-up. */
export function marketingReminderText(name: string, days: number) {
  return marketingClientLine("zip.reminder", { name, days });
}
