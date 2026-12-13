// A DMARC aggregate report (RFC 7489 appendix C) read into plain
// numbers. Method after parsedmarc (Apache-2.0), our own code. The
// XML is read with a small tag reader: reports are flat and regular.
export type Row = { ip: string; count: number; disposition: string;
  dkim: string; spf: string; headerFrom: string };
export type Report = { org: string; id: string; domain: string;
  begin: number; end: number; policy: string; rows: Row[] };

const one = (x: string, tag: string): string => {
  const m = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(x);
  return (m?.[1] ?? "").trim();
};
const all = (x: string, tag: string): string[] =>
  [...x.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "g"))]
    .map((m) => m[1] ?? "");

export function parseReport(xml: string): Report {
  const meta = one(xml, "report_metadata");
  const pol = one(xml, "policy_published");
  const rows = all(xml, "record").map((r): Row => ({
    ip: one(r, "source_ip"), count: Number(one(r, "count")) || 0,
    disposition: one(r, "disposition"),
    dkim: one(one(r, "policy_evaluated"), "dkim"),
    spf: one(one(r, "policy_evaluated"), "spf"),
    headerFrom: one(r, "header_from") }));
  if (!meta || !pol) throw new Error("not a DMARC aggregate report");
  const dr = one(meta, "date_range");
  return { org: one(meta, "org_name"), id: one(meta, "report_id"),
    domain: one(pol, "domain"), policy: one(pol, "p"),
    begin: Number(one(dr, "begin")), end: Number(one(dr, "end")),
    rows };
}

export type Summary = { total: number; aligned: number; failing: number;
  passRate: number; failingIps: { ip: string; count: number }[] };

/** A row aligns when DKIM or SPF passes, as DMARC itself decides. */
export function summarise(reports: Report[]): Summary {
  let total = 0, aligned = 0;
  const bad = new Map<string, number>();
  for (const r of reports) for (const w of r.rows) {
    total += w.count;
    if (w.dkim === "pass" || w.spf === "pass") aligned += w.count;
    else bad.set(w.ip, (bad.get(w.ip) ?? 0) + w.count);
  }
  return { total, aligned, failing: total - aligned,
    passRate: total ? aligned / total : 1,
    failingIps: [...bad].map(([ip, count]) => ({ ip, count }))
      .sort((a, b) => b.count - a.count) };
}
