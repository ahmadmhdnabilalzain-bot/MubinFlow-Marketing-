// The assisted runner (LEDGER 4np): signs in to the client's provider
// with the login the client gave, adds the site's records through the
// same steps the picture guide teaches, saves, reads them back, and
// hands over to the live check. It never leaves the provider's allowed
// pages: any other page stops the run and opens a ticket. Each action
// is logged with a masked screenshot. The login, and the sign-in code,
// are redacted from every line, error and name the run writes.
import type { GuideRecord } from "./guide-types";
import type { AssistedPage, PageRow } from "./assisted-page";
import {
  marketingPageAllowed, type AssistedProvider,
} from "./assisted-pages";
import {
  marketingAssistedPlan, type AssistedAction,
} from "./assisted-plan";
import { marketingRedact, marketingRedactError } from "./assisted-redact";

export type RunLog = { n: number; at: string; did: string; page: string;
  shot: string };
export type RunDeps = {
  page: AssistedPage; provider: AssistedProvider;
  /** The sign-in page; the provider's own, or a test mock's. */
  startUrl: string; mockHost?: string;
  login: { user: string; pass: string };
  /** Asks the client for the sign-in code, live; null if none comes. */
  askCode: () => Promise<string | null>;
  now: () => Date;
  /** Keeps a masked picture; answers where it was kept. */
  keepShot: (n: number, bytes: Uint8Array) => Promise<string>;
  /** Opens a ticket on the job (the reason is already redacted). */
  openTicket: (reason: string) => Promise<void>;
};
export type RunResult = { done: boolean; stopped?: string;
  needsCode?: boolean; log: RunLog[]; added: GuideRecord[] };

type State = { secrets: string[]; log: RunLog[]; d: RunDeps };

async function note(s: State, did: string): Promise<void> {
  const n = s.log.length + 1;
  const bytes = await s.d.page.screenshot({ mask: true });
  s.log.push({ n, at: s.d.now().toISOString(),
    did: marketingRedact(did, s.secrets),
    page: marketingRedact(s.d.page.url(), s.secrets),
    shot: await s.d.keepShot(n, bytes) });
}

const onList = (s: State) => marketingPageAllowed(s.d.provider,
  s.d.page.url(), s.d.mockHost);

async function stop(s: State, why: string, added: GuideRecord[] = []):
Promise<RunResult> {
  const reason = marketingRedact(why, s.secrets);
  await s.d.openTicket(reason);
  return { done: false, stopped: reason, log: s.log, added };
}

async function act(page: AssistedPage, a: AssistedAction): Promise<void> {
  switch (a.kind) {
    case "open-domain": return page.openDomain(a.label);
    case "click": case "save": return page.click(a.label);
    case "choose": return page.choose(a.label, a.value);
    case "fill": return page.fill(a.label, a.value);
    case "dns-only": return page.dnsOnly();
  }
}

async function signIn(s: State): Promise<RunResult | null> {
  const { page, login, startUrl } = s.d;
  if (!marketingPageAllowed(s.d.provider, startUrl, s.d.mockHost)) {
    return stop(s, "the sign-in page is not on the allowed list");
  }
  await page.goto(startUrl);
  // the password is typed only on a page of the list
  if (!onList(s)) return stop(s, "the sign-in page sent us elsewhere");
  await page.signIn(login.user, login.pass);
  await note(s, "signed in");
  if (await page.wantsCode()) {
    const code = await s.d.askCode();
    if (code === null) return { done: false, needsCode: true,
      stopped: "waiting for the sign-in code", log: s.log, added: [] };
    s.secrets.push(code);
    await page.enterCode(code);
    await note(s, "entered the sign-in code");
  }
  return onList(s) ? null : stop(s, "the provider sent us to a page "
    + "that is not on the allowed list");
}

const ADDRESS = new Set(["A", "AAAA", "CNAME"]);

/** An address record already there that ours would sit beside: a
 * person looks, as the guide tells a client to. */
function taken(rows: readonly PageRow[], want: readonly GuideRecord[],
  domain: string): string | null {
  const bare = (n: string) => n.trim().toLowerCase().replace(/\.$/, "");
  const at = (n: string) => {
    const x = bare(n);
    return x === domain || x === "@" ? "@"
      : x.endsWith(`.${domain}`) ? x.slice(0, -domain.length - 1) : x;
  };
  // several records of ours may share a name; any of them is ours
  const mine = (r: PageRow) => want.some((w) =>
    at(w.name) === at(r.name) && bare(w.value) === bare(r.value));
  const hit = rows.find((r) => ADDRESS.has(r.type.toUpperCase()) && !mine(r)
    && want.some((w) => at(w.name) === at(r.name)));
  return hit ? `an address record named ${at(hit.name)} is already there; `
    + "nothing was added" : null;
}

async function readBack(s: State, want: readonly GuideRecord[]):
Promise<GuideRecord[] | string> {
  const rows = await s.d.page.rows();
  await note(s, "read the records back");
  const miss = want.filter((r) => !rows.some((x) => x.type === r.type
    && x.value === r.value && (x.name === r.name
      || (r.name === "@" && x.name === "@"))));
  return miss.length === 0 ? [...want]
    : `${miss.length} record(s) are not in the list after saving`;
}

/** Does the steps for adding `records` to `domain`. Never throws: a
 * failure is a stop with a ticket, in words with the login taken out. */
export async function marketingRunAssisted(d: RunDeps, domain: string,
  records: readonly GuideRecord[]): Promise<RunResult> {
  const s: State = { secrets: [d.login.user, d.login.pass], log: [], d };
  try {
    const early = await signIn(s);
    if (early) return early;
    const plan = marketingAssistedPlan(d.provider, domain, records);
    const lead = marketingAssistedPlan(d.provider, domain, []).length;
    for (const [i, a] of plan.entries()) {
      if (i === lead) {
        const why = taken(await d.page.rows(), records, domain);
        if (why) return stop(s, why);
      }
      await act(d.page, a);
      if (!onList(s)) return stop(s, `${a.id} led to a page that is not `
        + "on the allowed list");
      await note(s, `${a.kind} ${a.label}`);
    }
    const back = await readBack(s, records);
    return typeof back === "string" ? stop(s, back)
      : { done: true, log: s.log, added: back };
  } catch (e) {
    return stop(s, marketingRedactError(e, s.secrets));
  } finally {
    await d.page.close();
  }
}
