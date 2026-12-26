// A client's fact is stated by the client or not given. A record stored
// with one filled in by guess still opens: that field alone is read as
// not given, saying whose it is and why, so the order's talk asks again.
// The stored bytes are not touched.
import { marketingBriefRoute } from "@payroll/engine/marketing";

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

/** `v` with every guess found along `path` read as not given. */
function read(v: unknown, path: string[], at: string, whose: Whose):
unknown {
  const [head, ...rest] = path;
  if (head === undefined) {
    return Object.hasOwn(held(v), "assumed")
      ? { notKnown: whose(at), askedOf: "the client" } : v;
  }
  if (head === "*") {
    return Array.isArray(v)
      ? v.map((x, i) => read(x, rest, `${at}.${i}`, whose)) : v;
  }
  if (!Object.hasOwn(held(v), head)) return v;
  return { ...held(v), [head]: read(held(v)[head], rest,
    at === "" ? head : `${at}.${head}`, whose) };
}

/** The recommendation's old list of assumptions becomes a question to
 * the client for each, naming the order and the field. */
function assumptions(body: Held, order: string): Held {
  if (!Object.hasOwn(body, "assumed")) return body;
  const { assumed, ...rest } = body;
  const list = held(assumed)["assumptions"];
  const asked = (Array.isArray(list) ? list : []).map((a) =>
    `${order}: what is ${String(held(a)["field"])}? We had guessed it, `
    + "and a guess is not read.");
  const open = Array.isArray(rest["openQuestions"])
    ? rest["openQuestions"] : [];
  return { ...rest, openQuestions: [...open, ...asked] };
}

type Ask = { field: string; ask: string };

/** A brief row whose evidence is "assumed" is left out, and the client
 * is asked. How the customer claims are known is one word, not a row:
 * it stays as stored, and the client is asked to confirm. */
function assumedWords(body: Held): { body: Held; asks: Ask[] } {
  const asks: Ask[] = [];
  const rows = body["competitors"];
  let now = body;
  if (Array.isArray(rows)
    && rows.some((r) => held(r)["evidence"] === "assumed")) {
    now = { ...body, competitors:
      rows.filter((r) => held(r)["evidence"] !== "assumed") };
    asks.push({ field: "competitors",
      ask: "Who do you see as your competitors?" });
  }
  if (held(body["customers"])["sourceOfClaims"] === "assumed") {
    asks.push({ field: "customers.sourceOfClaims",
      ask: "Who buys from you today, and how do you know?" });
  }
  return { body: now, asks };
}

/** Each thing not read gets its question to the client, once. */
function asked(body: Held, asks: Ask[], order: string): Held {
  const had = held(body["questionsForClient"])["questions"];
  const list = Array.isArray(had) ? had : [];
  const added = asks.filter((a) => !list.some((q) =>
    held(q)["field"] === a.field)).map((a) => ({ ...a, group: "business",
    why: `${order}: what we held was a guess and is not read` }));
  return added.length === 0 ? body : { ...body,
    questionsForClient: { questions: [...list, ...added] } };
}

/** Every field of a brief read as not given gets its question, so the
 * brief never holds a gap the client is not asked about. */
function questions(body: Held, fields: string[], order: string): Held {
  if (fields.length === 0) return body;
  const had = held(body["questionsForClient"])["questions"];
  const list = (Array.isArray(had) ? had : [])
    .filter((q) => !fields.includes(String(held(q)["field"])));
  const added = fields.map((field) => ({ field,
    group: /budget|Ceiling/.test(field) ? "money" : "business",
    ask: `What is your own figure for: ${
      marketingBriefRoute(field)?.label ?? field}?`,
    why: `${order}: the figure we held was a guess and is not read` }));
  return { ...body, questionsForClient: { questions: [...list, ...added] } };
}

/** A stored document as it is read today. */
export function marketingReadGuesses(record: unknown): unknown {
  const r = held(record);
  const kind = String(held(r["envelope"])["artifact"]);
  const before = held(r["body"]);
  const order = `client ${String(r["client"])}, order `
    + String(r["jobNumber"] ?? "not numbered");
  let body = before;
  if (kind === "agency-recommendation") body = assumptions(body, order);
  const found: string[] = [];
  for (const path of FACTS[kind] ?? []) {
    body = read(body, path.split("."), "", (at) => {
      found.push(at);
      return `${order}: the figure stored at ${at} was a guess and is `
        + "not read";
    }) as Held;
  }
  if (kind === "client-brief") {
    const words = assumedWords(body);
    body = asked(questions(words.body, found, order), words.asks, order);
  }
  return JSON.stringify(body) === JSON.stringify(before)
    ? record : { ...r, body };
}
