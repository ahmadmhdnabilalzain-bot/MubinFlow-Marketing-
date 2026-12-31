// What the client reads in the zip and in the message that carries it
// (LEDGER 4qt). Plain words, English and Arabic, UAE only; nothing
// here offers to host the site: the client's own host holds it. The
// Arabic is read from the gated store (LEDGER 4me); until its record
// passes, the zip carries the English only.
import {
  marketingClientArabicShown, marketingClientLine,
} from "@payroll/contract";
export type ZipFile = { path: string; bytes: number };

const line = (k: string) => marketingClientLine(`zip.${k}`);
const guide = (k: string) => marketingClientLine(`guide-more.${k}`);
const EN_LINE = line("line").en;
const AR_LINE = line("line").ar;

/** README.txt: the line in both languages and what is inside. */
export function marketingZipReadme(name: string,
  files: readonly ZipFile[]): string {
  const list = files.map((f) => `  ${f.path}`).join("\n");
  const english = [`${name}`, "", EN_LINE, "", line("inside").en,
    `  ${line("index").en}`, `  ${line("assets").en}`,
    `  ${guide("readme_guide").en}`, `  ${line("readme").en}`, "",
    "Files:", list,
    "",
    guide("readme_upload").en, ""];
  if (!marketingClientArabicShown("zip")) return english.join("\n");
  return [...english, "=".repeat(40), "", AR_LINE, "",
    line("inside").ar, `  ${line("index").ar}`,
    `  ${line("assets").ar}`, `  ${guide("readme_guide").ar}`,
    `  ${line("readme").ar}`, "",
    guide("readme_upload").ar, ""].join("\n");
}

/** The message that carries the download. */
export function marketingDeliveryText(name: string) {
  return {
    en: marketingClientLine("zip.delivery", { name, line: EN_LINE }).en,
    ar: marketingClientLine("zip.delivery", { name, line: AR_LINE }).ar };
}

/** A friendly reminder that points to the guide in the zip. */
export function marketingReminderText(name: string, days: number) {
  return marketingClientLine("zip.reminder", { name, days });
}
