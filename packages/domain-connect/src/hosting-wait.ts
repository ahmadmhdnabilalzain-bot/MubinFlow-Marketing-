// How long a changed record takes to show, from the company's own page
// where it says, else from GoDaddy's (read 24 Dec 2026).
import { marketingProviderId } from "./guide";
import type { Text } from "./guide-types";

const GODADDY = "https://www.godaddy.com/help/edit-an-a-record-19239";
const OWN: Record<string, { text: Text; source: string }> = {
  hostinger: { text: { en: "The change can take up to 24 hours to show.",
    ar: "قد يستغرق ظهور التغيير حتى 24 ساعة." },
  source: "https://www.hostinger.com/support/"
    + "1583249-how-to-manage-dns-records-at-hostinger/" },
  aeserver: { text: { en: "The change usually shows within 2 hours, "
    + "sometimes 48 hours.",
  ar: "يظهر التغيير عادةً خلال ساعتين، وأحيانًا 48 ساعة." },
  source: "https://www.aeserver.com/support/"
    + "dns-management-tool-manage-dns-records/" },
};
const OTHERS = { text: { en: "The change usually shows within an hour, at "
  + "times up to 48 hours.",
ar: "يظهر التغيير عادةً خلال ساعة، وأحيانًا حتى 48 ساعة." },
source: GODADDY };

const of = (company: string) => OWN[marketingProviderId(company)] ?? OTHERS;
export const waitFor = (company: string): Text => of(company).text;
export const WAIT_SOURCE = (company: string): string => of(company).source;
export const WAIT_TEXTS: readonly Text[] = [OTHERS.text,
  ...Object.values(OWN).map((o) => o.text)];
