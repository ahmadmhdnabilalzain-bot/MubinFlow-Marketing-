// The confirm-items gate (confirm-items.md). The sheet is turned into
// a View for one language: only what may be printed. Anything that is
// `to-confirm` or `not-shown` stays out and is listed in `held`.
// Nothing is guessed: a missing Arabic line refuses the edition.
import { called } from "./called";
import { type DataSheet, type Lang, type Person, KitRefused,
  type Credential } from "./types";

export type View = {
  lang: Lang; dir: "ltr" | "rtl";
  name: string; tradeName?: string;
  address?: string; licence?: string; trn?: string;
  phones: string[]; whatsapp?: string; email: string; web?: string;
  social: { network: string; handle: string }[];
  hours?: string; store?: true; about: string; services: string[];
  people: { name: string; title: string; phone?: string;
    email?: string; photo?: string; photoLarge?: string;
    photoFace?: { x: number; y: number; w: number; h: number } }[];
  credentials: { kind: string; name: string; body: string;
    number?: string }[];
  held: string[]; sector: DataSheet["sector"];
  cover?: string; work?: string[];
};

type Both = { en?: string | undefined; ar?: string | undefined };

function pick(b: Both, lang: Lang, what: string,
  miss: string[]): string {
  const said = b[lang];
  if (said) return said;
  miss.push(`${what} has no ${lang === "ar" ? "Arabic" : "English"} line`);
  return b.en ?? b.ar ?? "";
}

/** A phone number as it must sit in a line of text: in Arabic text its
 * groups would print in reverse order without the two marks. */
export const phoneRun = (v: Pick<View, "dir">, phone: string): string =>
  v.dir === "rtl" ? `\u200E${phone}\u200E` : phone;

/** The refusals that need no language: signature, wording, contact. */
export function sheetGaps(s: DataSheet): string[] {
  const out: string[] = [];
  if (!s.signed) out.push("the client has not signed the data sheet");
  if (s.sector === "health" && !s.publicWordingApproved) {
    out.push("the business has not stated that its public wording is "
      + "approved for use");
  }
  return out;
}

const live = (st: string) => st === "confirmed";

function who(p: Person, lang: Lang, miss: string[]) {
  const o: View["people"][number] = {
    name: pick(p.name, lang, `person ${called(p.name)}`, miss),
    title: pick(p.title, lang, `title of ${called(p.name)}`, miss) };
  if (p.phone) o.phone = p.phone;
  if (p.email) o.email = p.email;
  if (p.photo) o.photo = p.photo;
  if (p.photoLarge) o.photoLarge = p.photoLarge;
  if (p.photoFace) o.photoFace = p.photoFace;
  return o;
}

function creds(cs: Credential[], lang: Lang, miss: string[]) {
  return cs.filter((c) => live(c.status)).map((c) => {
    const o: View["credentials"][number] = { kind: c.kind,
      name: pick(c.name, lang, `${c.kind} ${called(c.name)}`, miss),
      body: c.body };
    if (c.number) o.number = c.number;
    return o;
  });
}

function heldList(s: DataSheet): string[] {
  const h: string[] = [];
  const add = (n: string, st: string) => {
    if (!live(st)) h.push(`${n} (${st})`);
  };
  if (s.licence) {
    add("licence number", s.licence.number.status);
    add("licence authority", s.licence.authority.status);
    if (s.licence.expiry) add("licence expiry", s.licence.expiry.status);
  }
  if (s.trn) add("TRN", s.trn.status);
  add("registered address", s.address.status);
  if (s.bank) add("bank details", s.bank.iban.status);
  s.people.forEach((p) => add(`person ${called(p.name)}`, p.status));
  s.credentials.forEach((c) => add(`${c.kind} ${called(c.name)}`, c.status));
  return h;
}

function licenceLine(s: DataSheet, lang: Lang, miss: string[]) {
  const l = s.licence;
  if (!l || !live(l.number.status) || !live(l.authority.status)) return;
  const auth = pick(l.authority, lang, "licence authority", miss);
  return `${auth} ${l.number.value}`;
}

/** The view of one edition, or KitRefused with every reason. */
export function viewOf(s: DataSheet, lang: Lang): View {
  const miss = sheetGaps(s);
  const p = (b: Both, w: string) => pick(b, lang, w, miss);
  const v: View = { lang, dir: lang === "ar" ? "rtl" : "ltr",
    name: p(s.legalName, "legal name"), phones: s.phones,
    email: s.email, social: s.social, sector: s.sector,
    about: p(s.about, "about text"),
    services: s.services.map((x) => p(x, `service ${called(x)}`)),
    people: s.people.filter((x) => live(x.status))
      .map((x) => who(x, lang, miss)),
    credentials: creds(s.credentials, lang, miss),
    held: heldList(s) };
  if (s.cover) v.cover = s.cover;
  if (s.work.length) v.work = s.work;
  if (s.tradeName) v.tradeName = p(s.tradeName, "trade name");
  if (live(s.address.status)) v.address = p(s.address, "address");
  const lic = licenceLine(s, lang, miss);
  if (lic) v.licence = lic;
  if (s.trn && live(s.trn.status)) v.trn = s.trn.value;
  if (s.store) v.store = true;
  if (s.whatsapp) v.whatsapp = s.whatsapp;
  if (s.web) v.web = s.web;
  if (s.hours) v.hours = p(s.hours, "opening hours");
  if (miss.length) throw new KitRefused(miss);
  return v;
}
