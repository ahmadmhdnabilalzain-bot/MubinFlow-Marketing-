// What the client does at their registrar, in words the app can show.
// Their mail records are never replaced.
import { registrarSteps } from "../registrar";

const bare = (h: string) => h.replace(/^www\./, "");
export const sameDomain = (host: string, domain: string) =>
  bare(host.toLowerCase()) === bare(domain.toLowerCase());

const KEEP_MAIL = "Leave the mail records (MX, SPF, DKIM, DMARC) as they "
  + "are, and do not turn on Email Routing: it replaces them.";

export function domainSteps(host: string, target: string,
  registrar: string): string[] {
  if (host.startsWith("www.")) {
    const s = registrarSteps(registrar, { kind: "records",
      rows: [`CNAME www.${bare(host)} -> ${target}`] });
    return [...s.steps, `Forward ${bare(host)} to https://${host}.`,
      KEEP_MAIL];
  }
  return [`${host} without www needs its DNS at Cloudflare.`,
    "Before you change name servers, copy every record you have now to "
    + "Cloudflare, the mail records above all.",
    `Then add the record CNAME ${host} -> ${target}.`, KEEP_MAIL];
}
