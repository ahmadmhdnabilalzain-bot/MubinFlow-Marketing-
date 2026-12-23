// Applying a change set the client approved: one change at a time,
// each re-read after it is written, the old value kept first. The
// first change that does not go through stops the run; the rest are
// left alone and said to be skipped. Nothing is retried.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { Ans, Json } from "./call";
import { isApproved, type Change, type ChangeSet } from "./changes";
import type { Ctx } from "./ctx";
import { create, find, hasPlugin } from "./redirect";
import { note, put, read, type Step } from "./write";

type A = { from: string; to: string; code: number };

async function field(ctx: Ctx, client: string, setId: string,
  c: Change, begun: boolean): Ans<object> {
  const cur = await read(ctx, client, c);
  if (!cur.ok) return cur;
  if (begun && cur.value === c.after) {
    await note(ctx, client, setId, c, "applied");
    return marketingOk();
  }
  if (cur.value !== c.before) return marketingRefuse("changed-since",
    `${c.field} on ${c.target.type} ${c.target.id} is not what the `
    + "client approved a change to; propose again");
  await note(ctx, client, setId, c, "writing");
  const w = await put(ctx, client, c, String(c.after));
  if (!w.ok) return w;
  await note(ctx, client, setId, c, "applied");
  return marketingOk();
}

async function redirect(ctx: Ctx, client: string, setId: string,
  c: Change, begun: boolean): Ans<object> {
  const a = c.after as A;
  const p = await hasPlugin(ctx, client);
  if (!p.ok) return p;
  if (!p.has) return marketingRefuse(
    "no-plugin", "the site no longer lists the Redirection plugin");
  const f = await find(ctx, client, a.from);
  if (!f.ok) return f;
  if (begun && f.found?.to === a.to && f.found.code === a.code) {
    await note(ctx, client, setId, c, "applied",
      { redirectId: f.found.id });
    return marketingOk();
  }
  if (f.found) return marketingRefuse("changed-since",
    `a redirect from ${a.from} already exists`);
  await note(ctx, client, setId, c, "writing");
  const w = await create(ctx, client, a as Json);
  const g = await find(ctx, client, a.from);
  if (!g.ok) return g;
  if (!g.found || g.found.to !== a.to || g.found.code !== a.code) {
    return w.ok ? marketingRefuse("platform-error", "the plugin took the "
      + "redirect but does not show it back; check the site") : w;
  }
  await note(ctx, client, setId, c, "applied", { redirectId: g.found.id });
  return marketingOk();
}

export async function apply(ctx: Ctx, client: string,
  input: Json | null | undefined): Ans<{ steps: Step[]; done: boolean }> {
  const set: ChangeSet | undefined = input?.set;
  if (!set || set.client !== client || !Array.isArray(set.changes)
    || !isApproved(set)) return marketingRefuse("not-approved",
    "this change set is not approved by the client as it stands: "
    + "propose it, show the diff, and record their yes (approveSet)");
  const rows = await ctx.journal.list(client, set.id);
  const was = new Map(rows.map((e) => [e.changeId, e.status]));
  const steps: Step[] = [];
  let stopped = false;
  for (const c of set.changes) {
    if (stopped) { steps.push({ id: c.id, status: "skipped" }); continue; }
    const state = was.get(c.id);
    if (state === "applied") {
      steps.push({ id: c.id, status: "applied" }); continue;
    }
    const r = await (c.kind === "redirect" ? redirect : field)(
      ctx, client, set.id, c, state === "writing");
    steps.push(r.ok ? { id: c.id, status: "applied" } : { id: c.id,
      status: "refused", code: r.code, message: r.message });
    stopped = !r.ok;
  }
  return marketingOk({ steps, done: !stopped });
}
