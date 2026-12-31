// A client's fact is stated by the client or not given. A record stored
// with one filled in by guess still opens: that field alone is read as
// not given, saying whose it is and why.
// The stored bytes are not touched.

import { MarketingAgentId } from "@payroll/contract";

type Held = Record<string, unknown>;
const held = (r: unknown): Held => (r !== null && typeof r === "object"
  && !Array.isArray(r) ? r as Held : {});

const G = "goalTargetCeilingLeadDefinition";
/** Every field that was open to a guess and is now stated or not given,
 * by kind of document; `*` is every row. */
const FACTS: Record<string, string[]> = {
  "client-brief": [`${G}.baselineValue`, `${G}.targetValue`,
    `${G}.targetDate`, `${G}.costCeiling`, "budget.mediaMonthly",
    "budget.agencyFee"],
  "budget-allocation": ["unitEconomics.contributionPerOrder.amount",
    "unitEconomics.averageOrder", "unitEconomics.costCeiling",
    "allocation.envelope"],
  "marketing-strategy": ["budgetAndForecast.contributionPerSale",
    "budgetAndForecast.firstSaleContribution"],
  "content-pillars": ["campaignIdeas.ideas.*.baseline"],
};

type Whose = (at: string) => string;
/** Who is asked is a seat of ours, never the client (5dq). */
const ASKER = "account-manager";

/** `v` with every guess found along `path` read as not given. */
function read(v: unknown, path: string[], at: string, whose: Whose):
unknown {
  const [head, ...rest] = path;
  if (head === undefined) {
    return Object.hasOwn(held(v), "assumed")
      ? { notKnown: whose(at), askedOf: ASKER } : v;
  }
  if (head === "*") {
    return Array.isArray(v)
      ? v.map((x, i) => read(x, rest, `${at}.${i}`, whose)) : v;
  }
  if (!Object.hasOwn(held(v), head)) return v;
  return { ...held(v), [head]: read(held(v)[head], rest,
    at === "" ? head : `${at}.${head}`, whose) };
}

/** A brief as it is read today: a row whose evidence is "assumed" is left
 * out, and no line or section of it asks anybody (5dq). */
function briefToday(body: Held): Held {
  const rows = body["competitors"];
  const { questionsForClient: _q, ...rest } = body;
  const now = !Array.isArray(rows) ? rest : { ...rest, competitors:
    rows.filter((r) => held(r)["evidence"] !== "assumed") };
  return unasked(now) as Held;
}

/** `v` with no "not known" naming who is asked. */
function unasked(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(unasked);
  if (v === null || typeof v !== "object") return v;
  const all = Object.entries(v as Held)
    .filter(([k]) => !(k === "askedOf" && "notKnown" in (v as Held)));
  return Object.fromEntries(all.map(([k, x]) => [k, unasked(x)]));
}

/** `v` with every "who is asked" a seat of ours. */
function ours(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(ours);
  if (v === null || typeof v !== "object") return v;
  const all = Object.entries(v as Held).map(([k, x]) =>
    [k, k === "askedOf" && "notKnown" in (v as Held)
      && !MarketingAgentId.safeParse(x).success ? ASKER : ours(x)]);
  return Object.fromEntries(all);
}

/** A stored document as it is read today. */
export function marketingReadGuesses(record: unknown): unknown {
  const r = held(record);
  const kind = String(held(r["envelope"])["artifact"]);
  const before = held(r["body"]);
  const order = `client ${String(r["client"])}, order `
    + String(r["jobNumber"] ?? "not numbered");
  let body = before;
  for (const path of FACTS[kind] ?? []) {
    body = read(body, path.split("."), "", (at) =>
      `${order}: the figure stored at ${at} was a guess and is not read`,
    ) as Held;
  }
  if (kind === "client-brief") body = briefToday(body);
  if (kind === "research-dossier" || kind === "marketing-strategy") {
    body = ours(body) as Held;
  }
  return JSON.stringify(body) === JSON.stringify(before)
    ? record : { ...r, body };
}
