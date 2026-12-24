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
  + "again what they already told us; say so when you use it.";

type Turn = { from: string; text: string };
const lines = (turns: readonly Turn[]) => turns.map((t) =>
  `${t.from === "client" ? "client" : "us"}: ${t.text}`);

/** Older lines sharing a word of four letters or more with `asked`. */
function askedFor(turns: readonly Turn[], asked: string): string[] {
  const words = asked.toLowerCase().match(/\p{L}{4,}/gu) ?? [];
  return lines(turns.filter((t) => words.some((w) =>
    t.text.toLowerCase().includes(w)))).slice(-ASKED_LINES);
}

function told(title: string, turns: readonly Turn[],
  brief: Record<string, string>, asked: string): string {
  const all = lines(turns).join("\n");
  if (all.length <= WHOLE) return `## ${title}\n${all}`;
  const kept = Object.entries(brief).map(([k, v]) => `${k}: ${v}`);
  return [`## ${title}`, ...kept,
    `(${turns.length - LAST_TURNS} earlier messages are kept on file)`,
    ...askedFor(turns.slice(0, -LAST_TURNS), asked),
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
    out.push(told(`${x.service}, order ${x.order}`, x.turns,
      { ...Object.fromEntries(Object.entries(x.floor).map(([k, v]) =>
        [k, v.value])), ...x.brief }, asked));
  }
  for (const [name, got] of [["changes", adjust], ["concepts", concept],
    ["scene", scene]] as const) {
    for (const r of got.ok ? got.records : []) {
      const x = r.record;
      const title = `${name}, job ${x.jobNumber}`;
      if (x.client === c && x.turns.length > 0 && title !== st.own) {
        out.push(told(title, x.turns, {}, asked));
      }
    }
  }
  return out.length > 0 ? `${HEAD}\n${out.join("\n")}` : "";
}
