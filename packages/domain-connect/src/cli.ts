// The command line behind tools/domain-connect.mjs. Read-only: it asks
// DNS and the provider's public settings, builds a link, and checks a
// live site. It never changes DNS and never contacts a provider's
// apply address.
import { marketingLiveHttp as fetchHttp } from "./http";
import { marketingSiteCheck } from "./check";
import { dohLookup } from "./doh";
import { marketingDiscover } from "./discover";
import { marketingRoute } from "./route";
import { guideCommand, hostingCommand, mediaCommand } from "./cli-guide";

const USAGE = "usage: domain-connect.mjs discover <domain> | link "
  + "<domain> --ip x --cname y [--redirect url] [--host sub] "
  + "[--minutes n] [--invite addr] | check <domain> --a ip | --cname n "
  + "[--path /] | guide <provider> <domain> --ip x --cname y [--lang "
  + "en|ar] [--ns a,b] | screens | guide-build <id> <name> <url>... | "
  + "mask [--from dir] | guide-pdf [--out dir] [--domain d]";

function flags(a: string[]): Map<string, string> {
  const m = new Map<string, string>();
  for (let i = 0; i < a.length; i += 2) {
    const k = a[i] as string;
    const v = a[i + 1];
    if (!k.startsWith("--") || v === undefined) throw new Error(USAGE);
    m.set(k.slice(2), v);
  }
  return m;
}

const need = (f: Map<string, string>, k: string) => {
  const v = f.get(k);
  if (!v) throw new Error(`--${k} is needed`);
  return v;
};

async function link(domain: string, f: Map<string, string>) {
  const http = fetchHttp;
  const discovery = await marketingDiscover(domain, http,
    dohLookup(http));
  const host = f.get("host");
  const route = marketingRoute({ discovery,
    records: { ip: need(f, "ip"), cname: need(f, "cname") },
    inviteTo: f.get("invite") ?? "operations@example.invalid",
    link: { settings: discovery.domainConnect.settings ?? {},
      redirectUri: f.get("redirect") ?? "https://app.mubinflow.ae/domain",
      ...(host ? { host } : {}), now: new Date(),
      validForMinutes: Number(f.get("minutes") ?? 60) } });
  return { discovery, route };
}

async function check(domain: string, f: Map<string, string>) {
  const a = f.get("a");
  const pointsAt = a ? { type: "A" as const, content: a }
    : { type: "CNAME" as const, content: need(f, "cname") };
  return marketingSiteCheck({ domain, pointsAt,
    pages: [{ path: f.get("path") ?? "/" }] }, fetchHttp,
  dohLookup(fetchHttp), new Date());
}

/** Prints one JSON answer; returns the exit code. */
export async function main(argv: string[]): Promise<number> {
  const [cmd, domain, ...rest] = argv;
  try {
    if (!cmd) throw new Error(USAGE);
    if (cmd === "screens" || cmd === "guide" || cmd === "guide-build") {
      const pos = rest.filter((x, i) => !x.startsWith("--")
        && !(rest[i - 1] ?? "").startsWith("--"));
      const fl = flags(rest.filter((x, i) => x.startsWith("--")
        || (rest[i - 1] ?? "").startsWith("--")));
      console.log(guideCommand(cmd, cmd === "guide-build"
        ? [domain ?? "", ...rest] : [domain ?? "", ...pos], fl));
      return 0;
    }
    if (cmd === "hosting-pdf") {
      const draft = rest.includes("--draft");
      console.log(await hostingCommand(domain ?? "",
        flags(rest.filter((x) => x !== "--draft")), draft));
      return 0;
    }
    if (cmd === "mask" || cmd === "guide-pdf") {
      console.log(await mediaCommand(cmd, flags(domain ? [domain, ...rest]
        : rest)));
      return 0;
    }
    if (!domain) throw new Error(USAGE);
    const f = flags(rest);
    const out = cmd === "discover"
      ? await marketingDiscover(domain, fetchHttp, dohLookup(fetchHttp))
      : cmd === "link" ? await link(domain, f)
        : cmd === "check" ? await check(domain, f) : undefined;
    if (!out) throw new Error(USAGE);
    console.log(JSON.stringify(out, null, 2));
    return 0;
  } catch (e) {
    console.error((e as Error).message);
    return 2;
  }
}
