// The content package's download (LEDGER 4gl): once the order is paid
// the client takes the finished posts and reels as one zip, organised
// for any scheduling tool, and is told that approved posts are scheduled
// on the accounts they connect (4ul). A zip of stored entries, no dependency.
import { createHash } from "node:crypto";
import rejected from "../../../../org/rejected-pieces.json" with {
  type: "json" };
import { crc32 } from "node:zlib";
import { MARKETING_ASK_IN_CHAT, marketingClientArabicShown,
  marketingClientLine, marketingClientLineHeld }
  from "@payroll/contract";

export type ContentPiece = {
  /** The day the piece is meant for, `YYYY-MM-DD`. */
  date: string; platform: string; caption: string;
  /** The same caption in Arabic: both are in the package (4rs). */
  captionAr?: string;
  /** False when the order asked for no Arabic (4yz). */
  arabic?: boolean;
  /** A file marked as a labelled stand-in is named so, and the guide
   * says what that name means. */
  files: { name: string; bytes: Uint8Array; standIn?: boolean }[];
};
type Entry = { name: string; data: Buffer };

export const HOW_POSTED = "Once you approve a post, we schedule it on "
  + "the accounts you connect. These files are yours too: schedule.csv "
  + "lists each piece with its day and platform.";

const safe = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "") || "x";
const cell = (s: string) => `"${s.replace(/"/g, '""').replace(/\r?\n/g,
  " ")}"`;

const GUIDE = ["title", "inside", "folders", "schedule", "standin",
  "steps_title", "step1", "step2", "step3", "own", "changes"];
/** Whether every line of the guide has Arabic to be shown. */
const wholeArabic = () => marketingClientArabicShown("social")
  && !GUIDE.some((k) => marketingClientLineHeld(`social.guide.${k}`));

const part = (k: string, l: "en" | "ar") =>
  marketingClientLine(`social.guide.${k}`)[l];

/** How to use the package, in English and then in Arabic (4rs): what
 * is inside, the steps to post one elsewhere, and what we schedule.
 * The Arabic follows only when every line of it may be shown (4me,
 * 4wa); until then the guide is the English alone. */
export function usageGuide(arabic = true): string {
  const one = (l: "en" | "ar") => [part("title", l), "",
    part("inside", l) + ":", `- ${part("folders", l)}`,
    `- ${part("schedule", l)}`, `- ${part("standin", l)}`, "",
    part("steps_title", l) + ":", part("step1", l), part("step2", l),
    part("step3", l), "", part("own", l), part("changes", l)].join("\n");
  if (!arabic || !wholeArabic()) {
    return `${one("en")}\n`;
  }
  return `${one("en")}\n\n${"=".repeat(40)}\n\n${one("ar")}\n`;
}

/** The files of the package, in folders one for each piece. */
export function contentEntries(pieces: ContentPiece[]): Entry[] {
  const out: Entry[] = [{ name: "README.txt",
    data: Buffer.from(`${HOW_POSTED}\n`) },
  { name: "usage-guide.txt", data: Buffer.from(usageGuide(
    !pieces.every((p) => p.arabic === false))) }];
  const both = pieces.some((p) => p.captionAr !== undefined);
  const rows = [both ? "date,platform,folder,caption,caption_ar,files"
    : "date,platform,folder,caption,files"];
  const used = new Map<string, number>();
  for (const p of [...pieces].sort((a, b) =>
    (a.date ?? "").localeCompare(b.date ?? "")
    || a.platform.localeCompare(b.platform))) {
    // a piece on file with no day is handed over all the same
    if (p.date && !/^\d{4}-\d{2}-\d{2}$/.test(p.date)) {
      throw new Error(`the day "${p.date}" is not YYYY-MM-DD`);
    }
    const base = `${p.date || "undated"}-${safe(p.platform)}`;
    const n = (used.get(base) ?? 0) + 1;
    used.set(base, n);
    const dir = `${base}-${String(n).padStart(2, "0")}`;
    out.push({ name: `${dir}/caption.txt`, data: Buffer.from(p.caption) });
    if (p.captionAr !== undefined) out.push({ name: `${dir}/caption-ar.txt`,
      data: Buffer.from(p.captionAr) });
    for (const f of p.files) {
      out.push({ name: `${dir}/${safe(f.name.replace(/\.[^.]*$/, ""))}`
        + (f.standIn ? "-standin" : "")
        + (/\.[a-z0-9]+$/i.exec(f.name)?.[0].toLowerCase() ?? ""),
      data: Buffer.from(f.bytes) });
    }
    rows.push([p.date ?? "", p.platform, dir, p.caption,
      ...(both ? [p.captionAr ?? ""] : []),
      p.files.map((f) => f.name).join(" ")].map(cell).join(","));
  }
  out.push({ name: "schedule.csv", data: Buffer.from(`${rows.join("\n")}\n`) });
  return out;
}

/** A zip with every entry stored. */
export function zipOf(entries: Entry[]): Buffer {
  const locals: Buffer[] = [], central: Buffer[] = [];
  let at = 0;
  for (const e of entries) {
    const name = Buffer.from(e.name, "utf8"), crc = crc32(e.data);
    const l = Buffer.alloc(30);
    l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(20, 4);
    l.writeUInt16LE(0x0800, 6); l.writeUInt32LE(crc, 14);
    l.writeUInt32LE(e.data.length, 18); l.writeUInt32LE(e.data.length, 22);
    l.writeUInt16LE(name.length, 26);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4);
    c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8);
    c.writeUInt32LE(crc, 16); c.writeUInt32LE(e.data.length, 20);
    c.writeUInt32LE(e.data.length, 24); c.writeUInt16LE(name.length, 28);
    c.writeUInt32LE(at, 42);
    locals.push(l, name, e.data);
    central.push(c, name);
    at += 30 + name.length + e.data.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(at, 16);
  return Buffer.concat([...locals, cd, end]);
}

const REJECTED = new Set(rejected.sha256);

/** The file that carries our private invoice contact (4vl), or none.
 * The contact is the host's setting and goes on invoices only. */
function contactLeakIn(files: { name: string; bytes: Uint8Array }[]) {
  const contact = process.env["MARKETING_INVOICE_CONTACT"]?.trim()
    .toLowerCase();
  return contact ? files.find((f) => Buffer.from(f.bytes).toString("utf8")
    .toLowerCase().includes(contact))?.name : undefined;
}

/** What a client calls a piece by its form. */
const NAMED: Record<string, string> = { static: "post",
  carousel: "carousel", motion: "video", cinematic: "video" };

/** The package for a client, or the reason it is not given: nothing
 * is handed over before the order is paid, and an empty package is no
 * package. */
export function contentZip(o: { paid: boolean; pieces: ContentPiece[];
  /** Pieces left out unmade: the package names them in fixed words,
   * never leaving them out silently. No team words go with them. */
  notMade?: { day: string; form: string; part?: string | undefined }[]
    | undefined }):
{ ok: true; zip: Buffer } | { ok: false; reason: string } {
  if (!o.paid) return { ok: false, reason: "the order is not paid yet" };
  if (o.pieces.length === 0) return { ok: false,
    reason: "there is no finished content to download yet" };
  // LEDGER 4zs, 4zu: nothing of a refused piece is used again
  const refused = o.pieces.flatMap((p) => p.files).find((f) =>
    REJECTED.has(createHash("sha256").update(f.bytes).digest("hex")));
  if (refused) return { ok: false, reason: `${refused.name} is a picture `
    + "the owner refused, and it is not used again" };
  const entries = contentEntries(o.pieces);
  if (o.notMade?.length) entries.push({ name: "not-included.txt",
    data: Buffer.from(["Not included in this package:",
      ...o.notMade.map((x) => `- ${x.part ? `the ${x.part} of ` : ""}the ${
        NAMED[x.form] ?? "piece"} of ${x.day}`),
      marketingClientLine(MARKETING_ASK_IN_CHAT).en, ""].join("\n")) });
  const leak = contactLeakIn(entries.map((e) =>
    ({ name: e.name, bytes: e.data })));
  if (leak) return { ok: false, reason: `${leak} carries our private `
    + "invoice contact, which is not handed out" };
  return { ok: true, zip: zipOf(entries) };
}
