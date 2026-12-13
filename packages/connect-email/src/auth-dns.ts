// SPF, DKIM and DMARC read from DNS TXT answers alone (RFC 7208,
// 6376, 7489). Pure: the host fetches the answers, this judges them.
// Nothing here claims a mailbox provider will accept the mail.
export type Verdict = "ok" | "warn" | "fail" | "missing";
export type Finding = { verdict: Verdict; notes: string[] };

const unquote = (t: string) => t.replace(/^"|"$/g, "")
  .replace(/"\s+"/g, "");
const tags = (r: string): Map<string, string> => new Map(
  r.split(";").map((p) => p.trim()).filter(Boolean).map((p) => {
    const i = p.indexOf("=");
    return [p.slice(0, i).trim().toLowerCase(),
      p.slice(i + 1).trim()] as [string, string];
  }));

/** Counts the DNS lookups SPF makes (limit 10) from the record given;
 * includes cannot be followed without more answers, so they count 1. */
export function spfLookups(rec: string): number {
  return rec.split(/\s+/).filter((m) =>
    /^[+\-~?]?(include|a|mx|ptr|exists|redirect)([:=\/]|$)/i.test(m))
    .length;
}

export function checkSpf(txt: string[]): Finding {
  const all = txt.map(unquote).filter((t) => /^v=spf1(\s|$)/i.test(t));
  if (!all.length) return { verdict: "missing", notes: ["no SPF"] };
  if (all.length > 1) return { verdict: "fail", notes: [
    "more than one SPF record: receivers treat it as an error"] };
  const r = all[0] as string;
  const end = /\s([+\-~?]?)all\s*$/i.exec(r)?.[1] ?? "none";
  const notes: string[] = [];
  let verdict: Verdict = "ok";
  if (/\sptr(\s|:|$)/i.test(r)) {
    verdict = "warn"; notes.push("ptr is discouraged by RFC 7208");
  }
  if (end === "+") { verdict = "fail";
    notes.push("+all lets anyone send as this domain"); }
  else if (end === "none") { verdict = "fail";
    notes.push("no closing all mechanism"); }
  else if (end === "?") { if (verdict === "ok") verdict = "warn";
    notes.push("?all gives no protection"); }
  const n = spfLookups(r);
  if (n > 10) { verdict = "fail";
    notes.push(`${n} lookups; the limit is 10`); }
  else if (n > 7 && verdict === "ok") { verdict = "warn";
    notes.push(`${n} lookups already; includes add more`); }
  return { verdict, notes };
}

/** A DKIM selector's TXT answer: a public key must be present. */
export function checkDkim(txt: string[]): Finding {
  const r = txt.map(unquote).find((t) =>
    /(^|;)\s*(v=DKIM1|k=|p=)/i.test(t));
  if (!r) return { verdict: "missing", notes: ["no DKIM key"] };
  const t = tags(r);
  const p = (t.get("p") ?? "").replace(/\s+/g, "");
  if (!p) return { verdict: "fail", notes: [
    "empty p= means the key was revoked"] };
  const notes: string[] = [];
  let verdict: Verdict = "ok";
  if (t.get("k")?.toLowerCase() === "rsa" || !t.has("k")) {
    // base64 length of an RSA key: about 216 for 1024 bits, 392 for 2048
    const bits = p.length < 200 ? 512 : p.length < 300 ? 1024 : 2048;
    if (bits < 1024) { verdict = "fail";
      notes.push("RSA key under 1024 bits"); }
    else if (bits === 1024) { verdict = "warn";
      notes.push("1024-bit RSA works; 2048 is preferred"); }
  }
  if (/(^|;)\s*t=y/i.test(r)) { if (verdict === "ok") verdict = "warn";
    notes.push("t=y marks the domain as testing"); }
  return { verdict, notes };
}

export type DmarcFinding = Finding & { policy?: string | undefined; pct: number;
  rua: string[] };

export function checkDmarc(txt: string[]): DmarcFinding {
  const r = txt.map(unquote).find((t) => /^\s*v=DMARC1\s*;/i.test(t));
  if (!r) return { verdict: "missing", notes: ["no DMARC"], pct: 100,
    rua: [] };
  const t = tags(r);
  const policy = t.get("p")?.toLowerCase();
  const pct = Number(t.get("pct") ?? 100);
  const rua = (t.get("rua") ?? "").split(",").map((x) => x.trim())
    .filter(Boolean);
  const out = (verdict: Verdict, notes: string[]): DmarcFinding =>
    ({ verdict, notes, policy, pct, rua });
  if (!policy || !["none", "quarantine", "reject"].includes(policy)) {
    return out("fail", ["no valid p= tag"]);
  }
  const notes: string[] = [];
  let verdict: Verdict = "ok";
  if (policy === "none") { verdict = "warn";
    notes.push("p=none monitors only; move on once reports are clean"); }
  if (!rua.length) { verdict = verdict === "ok" ? "warn" : verdict;
    notes.push("no rua= address, so no aggregate reports arrive"); }
  if (pct < 100 && policy !== "none") { notes.push(
    `policy applies to ${pct} per cent of mail only`); }
  return out(verdict, notes);
}
