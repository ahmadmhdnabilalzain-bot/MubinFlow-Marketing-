// What the presentation says, as data: sections and blocks built
// from the gated view. PDF, DOCX and deck all read this, so a fact
// changes in one place and every item agrees. The order of sections
// follows the sector; nothing is invented.
import type { View } from "./gate";
import { phoneRun } from "./gate";
import { label } from "./labels";

export type Block =
  | { k: "para"; text: string }
  | { k: "list"; items: string[] }
  | { k: "rows"; rows: [string, string][] };
export type SectionId = "about" | "services" | "team" | "credentials"
  | "contact";
export type Section = { id: SectionId; title: string; blocks: Block[] };

const ORDER: Record<View["sector"], SectionId[]> = {
  trade: ["about", "services", "contact"],
  contracting: ["about", "services", "credentials", "team", "contact"],
  "professional-services": ["about", "services", "team", "credentials",
    "contact"],
  hospitality: ["about", "services", "contact"],
  health: ["about", "services", "team", "credentials", "contact"],
};

export function contactRows(v: View): [string, string][] {
  const l = (id: Parameters<typeof label>[0]) => label(id, v.lang);
  const rows: [string, string][] = [];
  if (v.address) rows.push([l("address"), v.address]);
  v.phones.forEach((p) => rows.push([l("phone"), phoneRun(v, p)]));
  if (v.whatsapp) rows.push([l("whatsapp"), v.whatsapp]);
  if (v.email) rows.push([l("email"), v.email]);
  if (v.web) rows.push([l("web"), v.web]);
  v.social.forEach((s) => rows.push([s.network, s.handle]));
  if (v.hours) rows.push([l("hours"), v.hours]);
  if (v.licence) rows.push([l("licence"), v.licence]);
  if (v.trn) rows.push([l("trn"), v.trn]);
  return rows;
}

function teamBlock(v: View): Block {
  return { k: "list", items: v.people.map((p) => `${p.name}, ${p.title}`) };
}

function credBlock(v: View): Block {
  return { k: "list", items: v.credentials.map((c) =>
    [c.name, c.body, c.number].filter(Boolean).join(", ")) };
}

export function sections(v: View): Section[] {
  const make: Record<SectionId, () => Section | null> = {
    about: () => ({ id: "about", title: label("about", v.lang),
      blocks: [{ k: "para", text: v.about }] }),
    services: () => ({ id: "services", title: label("services", v.lang),
      blocks: [{ k: "list", items: v.services }] }),
    team: () => v.people.length ? { id: "team",
      title: label("team", v.lang), blocks: [teamBlock(v)] } : null,
    credentials: () => v.credentials.length ? { id: "credentials",
      title: label("credentials", v.lang), blocks: [credBlock(v)] } : null,
    contact: () => ({ id: "contact", title: label("contact", v.lang),
      blocks: [{ k: "rows", rows: contactRows(v) }] }),
  };
  return ORDER[v.sector].map((id) => make[id]())
    .filter((s): s is Section => s !== null);
}

/** Every string the sections print, for the Arabic list and the checks. */
export function allText(v: View): string[] {
  const out = [v.name];
  if (v.tradeName) out.push(v.tradeName);
  for (const s of sections(v)) {
    out.push(s.title);
    for (const b of s.blocks) {
      if (b.k === "para") out.push(b.text);
      else if (b.k === "list") out.push(...b.items);
      else out.push(...b.rows.flat());
    }
  }
  return out;
}
