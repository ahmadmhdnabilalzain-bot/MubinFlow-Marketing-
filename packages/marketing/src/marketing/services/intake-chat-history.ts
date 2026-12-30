// The client's earlier talks, given to the agent at each turn (LEDGER
// 5bz, 5dp): every service and order is one relationship. Only this
// client's own records are read, and every word of them is given; what
// is too long for one call the runner reads in parts.
import type { MarketingPorts } from "../ports";

const HEAD = "Earlier talks with this client, their own words. Do not ask "
  + "again what they already told us; say so when you use it. An example "
  + "they liked elsewhere is not this order's: offer it, and record it "
  + "only on their yes.";

type Turn = { from: string; text: string };

function told(title: string, turns: readonly Turn[],
  brief: Record<string, string>): string {
  return [`## ${title}`,
    ...Object.entries(brief).map(([k, v]) => `${k}: ${v}`),
    ...turns.map((t) =>
      `${t.from === "client" ? "client" : "us"}: ${t.text}`)].join("\n");
}

type Store = MarketingPorts["store"];

/** The talk asking: an intake chat by service and order, or an order's
 * own chat by its title. */
type Asking = { client: string; service?: string | undefined;
  order?: string | undefined; own?: string | undefined };

/** The other talks of this client, or "" when there are none. */
export async function marketingEarlierTalks(store: Store,
  st: Asking): Promise<string> {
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
        [k, v.value])), ...x.brief }));
  }
  for (const [name, got] of [["changes", adjust], ["concepts", concept],
    ["scene", scene]] as const) {
    for (const r of got.ok ? got.records : []) {
      const x = r.record;
      const title = `${name}, job ${x.jobNumber}`;
      if (x.client === c && x.turns.length > 0 && title !== st.own) {
        out.push(told(title, x.turns, {}));
      }
    }
  }
  return out.length > 0 ? `${HEAD}\n${out.join("\n")}` : "";
}
