// The client's earlier talks, given to the agent at each turn (LEDGER
// 5bz): every service and order is one relationship. Only this client's
// own records are read. A short talk goes in whole; of a long one the
// kept brief stands for the start, with the last words as they were and
// the older lines the client's present words ask about.
import type { MarketingPorts } from "../ports";

/** A talk up to this long goes in whole. */
const WHOLE = 4000;
/** Words of a long talk kept as they were said. */
const LAST_TURNS = 12;
/** Older lines given word for word when they are asked about. */
const ASKED_LINES = 20;
const HEAD = "Earlier talks with this client, their own words. Do not ask "
  + "again what they already told us; say so when you use it. An example "
  + "they liked elsewhere is not this order's: offer it, and record it "
  + "only on their yes.";

type Turn = { from: string; text: string };
/** Picks, by meaning, the old lines the client's words ask about. */
export type MarketingLineFinder = (asked: string, lines: string[],
  client: string) => Promise<string[]>;
// one seat for the process: the host names it, loaded or bundled
const slot = globalThis as unknown as
  { __mubinLineFinder?: MarketingLineFinder | undefined };
export function marketingUseLineFinder(f: MarketingLineFinder | undefined) {
  slot.__mubinLineFinder = f;
}

const lines = (turns: readonly Turn[]) => turns.map((t) =>
  `${t.from === "client" ? "client" : "us"}: ${t.text}`);

/** The finder's choice; with none, the older lines sharing a word of
 * four letters or more with `asked`. */
async function askedFor(turns: readonly Turn[], asked: string,
  client: string): Promise<string[]> {
  const find = slot.__mubinLineFinder;
  if (find && asked && turns.length > 0) {
    try {
      return (await find(asked, lines(turns), client))
        .slice(0, ASKED_LINES);
    } catch (e) {
      console.warn(`earlier lines searched by words only: ${String(e)}`);
    }
  }
  const words = asked.toLowerCase().match(/\p{L}{4,}/gu) ?? [];
  return lines(turns.filter((t) => words.some((w) =>
    t.text.toLowerCase().includes(w)))).slice(-ASKED_LINES);
}

async function told(title: string, turns: readonly Turn[],
  brief: Record<string, string>, asked: string,
  client: string): Promise<string> {
  const all = lines(turns).join("\n");
  if (all.length <= WHOLE) return `## ${title}\n${all}`;
  const kept = Object.entries(brief).map(([k, v]) => `${k}: ${v}`);
  return [`## ${title}`, ...kept,
    `(${turns.length - LAST_TURNS} earlier messages are kept on file)`,
    ...await askedFor(turns.slice(0, -LAST_TURNS), asked, client),
    ...lines(turns.slice(-LAST_TURNS))].join("\n");
}

type Store = MarketingPorts["store"];

/** The talk asking: an intake chat by service and order, or an order's
 * own chat by its title. */
type Asking = { client: string; service?: string | undefined;
  order?: string | undefined; own?: string | undefined };

/** The other talks of this client, or "" when there are none. */
export async function marketingEarlierTalks(store: Store,
  st: Asking, asked = ""): Promise<string> {
  const c = st.client;
  const [intake, adjust, concept, scene] = await Promise.all([
    store.list(c, "intake-chat"), store.list(c, "adjust-chat"),
    store.list(c, "concept-chat"), store.list(c, "scene-chat")]);
  const out: string[] = [];
  for (const r of intake.ok ? intake.records : []) {
    const x = r.record;
    if (x.client !== c || (x.service === st.service
      && x.order === st.order)) continue;
    out.push(await told(`${x.service}, order ${x.order}`, x.turns,
      { ...Object.fromEntries(Object.entries(x.floor).map(([k, v]) =>
        [k, v.value])), ...x.brief }, asked, c));
  }
  for (const [name, got] of [["changes", adjust], ["concepts", concept],
    ["scene", scene]] as const) {
    for (const r of got.ok ? got.records : []) {
      const x = r.record;
      const title = `${name}, job ${x.jobNumber}`;
      if (x.client === c && x.turns.length > 0 && title !== st.own) {
        out.push(await told(title, x.turns, {}, asked, c));
      }
    }
  }
  return out.length > 0 ? `${HEAD}\n${out.join("\n")}` : "";
}
