// What every journey test shares (LEDGER 4sy): the two languages, the
// first-missing-step error, a signed Stripe test event, and a check
// that a client line reads in its own language. Outside services are
// the only stand-ins; each journey names the ones it uses.
import fs from "node:fs";
import path from "node:path";
import { createHmac } from "node:crypto";

export const LANGS = ["en", "ar"] as const;
export type Lang = (typeof LANGS)[number];
export const ARABIC = /[\u0600-\u06FF]/;

/** The held client lines (LEDGER 4wa): new lines are shown in English
 * in both languages until their Arabic passes the gate. Each is a
 * pattern, its `{slot}` words free. */
const HELD: RegExp[] = Object.values((JSON.parse(fs.readFileSync(
  path.resolve(import.meta.dirname,
    "../../org/client-arabic/held.json"), "utf8")) as { lines:
  Record<string, Record<string, string[]>> }).lines).flatMap((g) =>
  Object.values(g).map((parts) => parts.join(""))
    // a line that is mostly slots would match sentences it is not
    .filter((line) => !/\{\w+\}/.test(line)
      || (line.replace(/\{\w+\}/g, "").match(/\p{L}/gu)?.length ?? 0) >= 8)
    .map((line) => new RegExp(`^${line
      .replace(/[.*+?^$()|[\]\\]/g, "\\$&")
      .replace(/\{\w+\}/g, ".+?")}$`)));

export const isHeldLine = (en: string) => HELD.some((r) => r.test(en));

/** A journey that cannot go on: names the step and the open row of
 * org/workflow-gaps.json that records why. */
export class MissingStep extends Error {
  constructor(readonly journey: string, readonly step: string,
    readonly row: string, why: string) {
    super(`journey ${journey}: first missing step "${step}" `
      + `(open row ${row}): ${why}`);
    this.name = "MissingStep";
  }
}

/** The walk of one journey in one language: the steps it reached, and
 * the language gaps it met on the way (a gap is told, not hidden). */
export class Trail {
  readonly reached: string[] = [];
  readonly notes: string[] = [];
  constructor(readonly journey: string, readonly lang: Lang,
    readonly arRow: string) {}
  /** A step the code took and the test saw. */
  did(step: string) { this.reached.push(step); }
  /** A client line must read in the journey's language. Arabic that is
   * served as English (its group has no gate record, LEDGER 4me) is a
   * gap of row `row`; it does not stop the walk. */
  line(step: string, w: { en: string; ar: string }) {
    const s = w[this.lang];
    if (typeof s !== "string" || s.length === 0) {
      throw new Error(`a client line has no ${this.lang} text`);
    }
    const isAr = ARABIC.test(s);
    if (this.lang === "en" && isAr) {
      throw new Error(`the English line of ${step} holds Arabic: ${s}`);
    }
    // a held line is English by the owner's rule, not a gap
    if (this.lang === "ar" && !isAr && !isHeldLine(w.en)) {
      this.notes.push(`${step}: the Arabic line is served in English `
        + `(row ${this.arRow})`);
    }
  }
  /** The journey cannot go on: names the step and its open row. */
  stop(step: string, row: string, why: string): never {
    const seen = `reached: ${this.reached.join(" > ") || "nothing"}`;
    const also = this.notes.length ? `; also: ${this.notes.join("; ")}`
      : "";
    throw new MissingStep(this.journey, step, row,
      `${why} (${this.lang}; ${seen}${also})`);
  }
  /** The end of a walk with no stop: language gaps still fail it. */
  end() {
    if (this.notes.length) {
      this.stop("client-lines-in-arabic", this.arRow,
        "the walk is whole but its Arabic is not");
    }
  }
}

/** A Stripe test-mode `checkout.session.completed` body and its signed
 * header, made the way Stripe signs: HMAC SHA-256 of `t.body`. */
export function signedPaid(o: { session: string; client: string;
  order: string; amount: number; secret: string; nowMs: number;
  id: string }) {
  const body = JSON.stringify({ id: `evt_${o.id}`,
    type: "checkout.session.completed",
    data: { object: { id: o.session, payment_status: "paid",
      amount_total: o.amount, currency: "aed",
      client_reference_id: o.order,
      metadata: { client: o.client, order: o.order,
        period: o.order } } } });
  const t = Math.floor(o.nowMs / 1000);
  const v1 = createHmac("sha256", o.secret).update(`${t}.${body}`)
    .digest("hex");
  return { body, header: `t=${t},v1=${v1}` };
}

/** Whether the production host gives the clock a port for an order
 * machine: the job ports of the host are the ones the runner uses. */
export function wired(t: Trail, jobs: object, port: string, step: string,
  row: string, why: string) {
  if (!(port in jobs)) t.stop(step, row, why);
}

/** Whether a path of the client app has a page or a route file, with
 * dynamic folders ([id]) matching any one segment. The app's own base
 * path is not part of the path. */
export function appHasRoute(appDir: string, urlPath: string): boolean {
  const segs = urlPath.split(/[?#]/)[0]!.split("/").filter(Boolean);
  const walk = (dir: string, i: number): boolean => {
    if (i === segs.length) {
      return ["page.tsx", "page.ts", "route.ts"]
        .some((f) => fs.existsSync(path.join(dir, f)));
    }
    if (!fs.existsSync(dir)) return false;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!e.isDirectory()) continue;
      const lit = e.name === segs[i];
      const dyn = /^\[[^\]]+\]$/.test(e.name);
      if ((lit || dyn) && walk(path.join(dir, e.name), i + 1)) return true;
    }
    return false;
  };
  return walk(appDir, 0);
}
