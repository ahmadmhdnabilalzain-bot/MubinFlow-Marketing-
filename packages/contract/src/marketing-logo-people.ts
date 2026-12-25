// The people whose names go on the cards and e-mail signatures of a
// logo order, and the card choices, asked before payment (LEDGER 4ht,
// 4hv, 4hy, 4hz). Three names are included, with an editable template;
// nothing about a person is invented.
import { marketingClientLine } from "./marketing-client-arabic";

const say = (id: string, args: Record<string, string> = {}) =>
  marketingClientLine(`intake-logo-identity.${id}`, args).en;

export const MARKETING_LOGO_NAMES = 3;

type Floor = Readonly<Record<string, string | undefined>>;
export type LogoPerson = { name: string; title: string;
  phone?: string; email?: string; nameAr?: string; titleAr?: string };

const lines = (s: string) =>
  s.split(/[\n;؛]+/).map((l) => l.trim()).filter(Boolean);
const parts = (l: string) =>
  l.split(/\s*[,،]\s*/).map((p) => p.trim()).filter(Boolean);
const PHONE = /^\+?\d[\d ()-]{6,}\d$/;
const MAIL = /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/;

function personOf(line: string, ar: string | undefined): LogoPerson {
  const [name = "", ...rest] = parts(line);
  const phone = rest.find((p) => PHONE.test(p));
  const email = rest.find((p) => MAIL.test(p));
  const title = rest.filter((p) => p !== phone && p !== email).join(", ");
  const [nameAr = "", ...titleAr] = parts(ar ?? "");
  return { name, title, ...(phone ? { phone } : {}),
    ...(email ? { email } : {}), ...(nameAr ? { nameAr } : {}),
    ...(titleAr.length ? { titleAr: titleAr.join("، ") } : {}) };
}

/** The named people, the first three, and how many more were named. */
export function marketingLogoPeople(floor: Floor):
{ people: LogoPerson[]; more: number } {
  const ar = lines(floor["cardPeopleAr"] ?? "");
  const all = lines(floor["cardPeople"] ?? "").map((l, i) =>
    personOf(l, ar[i]));
  return { people: all.slice(0, MARKETING_LOGO_NAMES),
    more: Math.max(0, all.length - MARKETING_LOGO_NAMES) };
}

export type CardChoices = { faces?: 1 | 2; qr?: boolean;
  size?: "standard" | "other" };

/** The card choices as the client answered them; unanswered ones are
 * absent. `yes` reads a confirming word. */
export function marketingCardChoices(floor: Floor,
  yes: (say: string) => boolean): CardChoices {
  const at = (k: string) => (floor[k] ?? "").trim();
  const faces = at("cardFaces"), qr = at("cardQr"), size = at("cardSize");
  const two = /\b(two|2|both)\b|وجهان|وجهين/i.test(faces);
  const one = /\b(one|1|single)\b|وجه واحد/i.test(faces);
  const no = /^(no|without)\b|^(لا|بدون)/i.test(qr);
  const own = /(\d+)\s*(?:mm)?\s*[x×*]\s*(\d+)/i.exec(size);
  return {
    ...(two !== one ? { faces: two ? 2 as const : 1 as const } : {}),
    ...(no ? { qr: false } : yes(qr) || /^with\b/i.test(qr)
      ? { qr: true } : {}),
    ...(own && !(own[1] === "90" && own[2] === "50")
      ? { size: "other" as const }
      : own || yes(size) ? { size: "standard" as const } : {}) };
}

/** What still stops the cards before payment. `arabic` says whether a
 * line is the client's own typed Arabic. */
export function marketingCardHolds(floor: Floor, bilingual: boolean,
  yes: (say: string) => boolean, arabic: (s: string) => boolean):
string[] {
  const { people } = marketingLogoPeople(floor);
  const got = marketingCardChoices(floor, yes);
  const hasWeb = /https?:\/\/\S/i.test(floor["website"] ?? "");
  const out: string[] = [];
  // two people run together read as one long title: ask for them apart
  if (people.some((p) => /[,،]/.test(p.title))) {
    out.push(say("hold.people-apart"));
  } else if (!people.length || people.some((p) => !p.name || !p.title)) {
    out.push(say("hold.people"));
  } else if (bilingual && people.some((p) => !(p.nameAr && p.titleAr
    && arabic(p.nameAr) && arabic(p.titleAr)))) {
    out.push(say("hold.arabic", { line: say("line.people") }));
  }
  if (!bilingual && !got.faces) out.push(say("hold.faces"));
  if (got.qr === undefined) out.push(say("hold.qr"));
  if (got.qr && !hasWeb) out.push(say("hold.qr-web"));
  if (got.size === "other") out.push(say("hold.size-other"));
  if (!got.size) out.push(say("hold.size"));
  return out;
}

/** What the approved list says about the cards and signatures. */
export function marketingCardLines(floor: Floor): string[] {
  const { people, more } = marketingLogoPeople(floor);
  return [...people.filter((p) => p.name && p.title).map((p) =>
    say("people.card", { name: p.name, title: p.title }).slice(0, 300)),
  ...(more ? [say("people.more")] : [])];
}

/** The beginnings of the lines code writes, so it can take them out. */
export const marketingCardLineHeads = (): string[] =>
  [say("people.card", { name: "\u0000", title: "" }).split("\u0000")[0]!,
    say("people.more")];
