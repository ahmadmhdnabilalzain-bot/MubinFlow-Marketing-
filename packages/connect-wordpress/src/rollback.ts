// Rolling back: puts the old value back, newest change first, one at
// a time, each re-read. A value someone changed since is left alone
// and the run stops, so a rollback never overwrites newer work.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { Ans, Json } from "./call";
import type { Change } from "./changes";
import type { Ctx, Entry } from "./ctx";
import { find, remove } from "./redirect";
import { note, put, read, type Step } from "./write";

const asChange = (e: Entry): Change => ({ id: e.changeId,
  kind: e.kind as Change["kind"], target: e.target as Change["target"],
  field: e.field, before: e.before, after: e.after, diff: "" });

async function field(ctx: Ctx, client: string, e: Entry): Ans<object> {
  const c = asChange(e);
  const cur = await read(ctx, client, c);
  if (!cur.ok) return cur;
  if (cur.value === e.before) return marketingOk();
  if (cur.value !== e.after) return marketingRefuse("changed-since",
    `${e.field} on ${e.target.type} ${e.target.id} has changed since `
    + "we wrote it; it is left as it is");
  return put(ctx, client, c, String(e.before));
}

async function redirect(ctx: Ctx, client: string, e: Entry): Ans<object> {
  const from = (e.after as Json).from as string;
  const f = await find(ctx, client, from);
  if (!f.ok) return f;
  if (!f.found) return marketingOk();
  const a = e.after as { to: string; code: number };
  if (f.found.to !== a.to || f.found.code !== a.code) {
    return marketingRefuse("changed-since", `the redirect from ${from} `
      + "has changed since we wrote it; it is left as it is");
  }
  const w = await remove(ctx, client, f.found.id);
  const g = await find(ctx, client, from);
  if (g.ok && !g.found) return marketingOk();
  return w.ok ? marketingRefuse("platform-error", "the redirect is "
    + "still there after the delete; check the plugin") : w;
}

export async function rollback(ctx: Ctx, client: string,
  input: Json | null | undefined): Ans<{ steps: Step[]; done: boolean }> {
  const id = input?.setId;
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id)) {
    return marketingRefuse("invalid-input", "setId: the id of a set");
  }
  const want: unknown = input?.changeIds;
  const rows = (await ctx.journal.list(client, id))
    .filter((e) => e.status !== "reverted"
      && (!Array.isArray(want) || want.includes(e.changeId))).reverse();
  const steps: Step[] = [];
  let stopped = false;
  for (const e of rows) {
    if (stopped) { steps.push({ id: e.changeId, status: "skipped" });
      continue; }
    const r = await (e.kind === "redirect" ? redirect : field)(
      ctx, client, e);
    if (r.ok) await note(ctx, client, id, asChange(e), "reverted");
    steps.push(r.ok ? { id: e.changeId, status: "reverted" }
      : { id: e.changeId, status: "refused", code: r.code,
        message: r.message });
    stopped = !r.ok;
  }
  return marketingOk({ steps, done: !stopped });
}
