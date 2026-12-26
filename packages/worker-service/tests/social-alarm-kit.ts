// The alarms of held rows, kept in a small store, with a declared reply.
import type { rig } from "./social-order-kit";

/** The alarms of the held rows, kept in a small store. */
export function alarms(r: ReturnType<typeof rig>) {
  const kept = new Map<string, object>();
  const said: { do?: "stop" | "go-on" | "remake" | undefined } = {};
  const store = (r.e as never as { host: { ports: { store:
    Record<string, unknown> } } }).host.ports.store;
  const answer = () => said.do ? { answer: { reply: { do: said.do },
    words: "stop", by: "lead" } } : {};
  store.get = async (_c: string, col: string, id: string) =>
    col === "alarm" && kept.has(id)
      ? { ok: true, version: 1, record: { ...kept.get(id), ...answer() } }
      : { ok: false, code: "not-found" };
  const put = async (_c: string, _col: string, ...rest: unknown[]) => {
    const rec = rest.find((x) => typeof x === "object") as
      { subject: string };
    kept.set(`talk-held/${rec.subject}`, rec);
    return { ok: true };
  };
  store.create = put;
  store.replace = put;
  return { said, open: () => [...kept.values()]
    .filter((x) => !("closedAt" in x)).length };
}
