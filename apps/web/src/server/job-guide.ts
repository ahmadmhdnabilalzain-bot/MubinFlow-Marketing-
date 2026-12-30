// The set-up guide on the client's job page (LEDGER 5ei): the same PDF
// the zip carries, in the page's language, made again from what the
// client has answered since. Loaded by file address (load.ts).
import {
  marketingGuideFiles,
} from "@payroll/marketing/marketing";
import type { HostKit } from "./kit";

/** The guide of a delivered job; null before anything is delivered. */
export async function guideOf(k: HostKit, client: string, job: string,
  lang: "en" | "ar") {
  const s = k.ports.store;
  const d = await s.list(client, "job-delivery", (x) => x.jobNumber === job);
  if (!d.ok || d.records.length === 0) return null;
  const h = await s.get(client, "job-hosting", job);
  const [file] = await marketingGuideFiles({ languages: [lang],
    ...(h.ok ? { answer: h.record } : {}) });
  return { name: `website-guide-${lang}.pdf`, bytes: file!.bytes };
}
