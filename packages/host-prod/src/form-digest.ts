// The hourly digest of the enquiries a busy site could not be mailed one
// by one (form-overflow.ts). A digest has a size a mail provider takes:
// it is split by count and by bytes, and each part is named by its own
// rows. What a visitor wrote is set in from the margin, so no words of
// theirs can pass for the start of another enquiry.
import { createHash } from "node:crypto";
import { clientLine } from "../../../org/client-arabic/lines";
import { addressOf, HELD, type Keeping } from "./form-overflow";
import { queueEnquiry, type Enquiry } from "./runner-outbox";

export const DIGEST_ROWS = 200;
export const DIGEST_BYTES = 200_000;

type Kept = { key: string; row: Enquiry };

/** The held rows of each site and finished hour. */
async function finishedHours(h: Keeping): Promise<Map<string, Kept[]>> {
  const rows = (await h.db.query("select key, value from host_kv where "
    + "area = $1 order by key", [HELD])).rows;
  const hours = new Map<string, Kept[]>();
  const now = h.time.iso().slice(0, 13);
  for (const r of rows) {
    const [site, hour] = String(r.key).split("/");
    if (hour! >= now) continue;
    const of = `${site}/${hour}`;
    const list = hours.get(of) ?? [];
    list.push({ key: String(r.key),
      row: JSON.parse(String(r.value)) as Enquiry });
    hours.set(of, list);
  }
  return hours;
}

const setIn = (text: string) => text.split(/\r\n|[\r\n\u2028\u2029]/)
  .map((l) => `  ${l}`).join("\n");

/** Parts no larger than the limits; a part holds at least one row. */
function parts(held: Kept[]): Kept[][] {
  const out: Kept[][] = [];
  let size = 0;
  for (const k of held) {
    const bytes = Buffer.byteLength(setIn(k.row.en)) + 40;
    const last = out.at(-1);
    if (!last || last.length >= DIGEST_ROWS || size + bytes > DIGEST_BYTES) {
      out.push([k]);
      size = bytes;
    } else {
      last.push(k);
      size += bytes;
    }
  }
  return out;
}

async function queuePart(h: Keeping, site: string, part: Kept[]) {
  const keys = part.map((x) => x.key);
  const mark = createHash("sha256").update(keys.join()).digest("hex")
    .slice(0, 16);
  const first = part[0]!.row;
  const head = clientLine("site-forms.digest", { count: part.length }).en;
  const body = part.map((x, i) => `---- enquiry ${i + 1} of ${part.length
  } ----\n${setIn(x.row.en)}`);
  // queued first, then cleared: a stop between the two repeats nothing
  await queueEnquiry(h.db, `form/${site}/digest-${mark}`, { ...first,
    to: await addressOf(h, first.client, first.to), subject: head,
    en: [head, ...body].join("\n\n") }, h.time.iso());
  const marks = keys.map((_, i) => `$${i + 2}`).join(", ");
  await h.db.query("delete from host_kv where area = $1 and key in "
    + `(${marks})`, [HELD, ...keys]);
}

export async function digestForms(h: Keeping): Promise<number> {
  let sent = 0;
  for (const [of, held] of await finishedHours(h)) {
    for (const part of parts(held)) {
      await queuePart(h, of.split("/")[0]!, part);
      sent += 1;
    }
  }
  return sent;
}
