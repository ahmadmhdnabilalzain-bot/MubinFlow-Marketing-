// DNS over HTTPS (RFC 8484 JSON form, as served by dns.google): the one
// place this package reads DNS. A test scripts the Http seam with a
// recorded answer; a live run uses fetch. "No such name" is an empty
// answer; a failed request is an error, never an empty answer.
import type { Http } from "@payroll/marketing-site-deploy";

export type Lookup = {
  ns(name: string): Promise<string[]>;
  txt(name: string): Promise<string[]>;
  a(name: string): Promise<string[]>;
  cname(name: string): Promise<string[]>;
};

const TYPES = { NS: 2, CNAME: 5, TXT: 16, A: 1 } as const;
const DOH = "https://dns.google/resolve";
type Answer = { type: number; data: string };

const norm = (s: string) => s.replace(/\.$/, "").toLowerCase();
const unquote = (s: string) => s.replace(/^"|"$/g, "").replace(/" "/g, "");

async function ask(
  http: Http, name: string, type: keyof typeof TYPES,
): Promise<string[]> {
  const url = `${DOH}?name=${encodeURIComponent(name)}&type=${type}`;
  const r = await http({ method: "GET", url,
    headers: { accept: "application/dns-json" } });
  if (r.status !== 200) throw new Error(`DNS lookup status ${r.status}`);
  const j = JSON.parse(new TextDecoder().decode(r.body)) as
    { Status: number; Answer?: Answer[] };
  if (j.Status !== 0 && j.Status !== 3) {
    throw new Error(`DNS lookup failed for ${name} (code ${j.Status})`);
  }
  return (j.Answer ?? []).filter((x) => x.type === TYPES[type])
    .map((x) => x.data);
}

/** A lookup that goes through the given Http seam. */
export function dohLookup(http: Http): Lookup {
  return {
    ns: async (n) => (await ask(http, n, "NS")).map(norm),
    txt: async (n) => (await ask(http, n, "TXT")).map(unquote),
    a: (n) => ask(http, n, "A"),
    cname: async (n) => (await ask(http, n, "CNAME")).map(norm),
  };
}
