// The fix step of the search order (LEDGER 4vy, 5di, 4kg): after the
// hand-over, the changes the client's own WordPress connector can make
// are worked out and shown to the client. Their yes, given in the app,
// is the only thing that lets the apply step write; their no, or no
// answer, writes nothing. Once applied, the client can ask for it all
// to be put back. Pure over the order and the doors the host gives.
import { marketingContactRefusal } from "@payroll/contract";
import { marketingClientLine } from "@payroll/contract";
import { searchPreviewLink } from "./search-client";
import type { SearchOrder, SearchPorts } from "./search-order";
import {
  applyFix, approveFix, rollbackFix, type Fix, type FixPorts, type Refusal,
  type Shown,
} from "./search-fixes";

export type FixStatus = "none" | "offered" | "yes" | "declined"
  | "applied" | "rollback-asked" | "rolled-back" | "check";
export type FixState = { status: FixStatus; fix?: Fix; shown?: Shown[];
  left?: string[]; by?: string; note?: string;
  /** When it was offered: the client's wait begins there. */
  at?: string };

/** What the host gives for one client whose WordPress is connected. */
export type FixTools = { ports: FixPorts;
  propose(o: SearchOrder): Promise<({ ok: true; fix: Fix; shown: Shown[];
    left: string[] }) | Refusal> };
/** The client's connected WordPress, or null when none is. */
export type FixDoors = (client: string) => Promise<FixTools | null>;

export const FIX_STEP_IDS = ["fix-proposal", "fix-approval", "fix-apply",
  "fix-rollback"] as const;

/** Whether a step of the fix lane is wanted now. Every other step is. */
export function fixApplies(o: SearchOrder, id: string): boolean {
  const st = o.fix?.status;
  if (id === "fix-approval") return st === "offered";
  if (id === "fix-apply") return st === "yes";
  if (id === "fix-rollback") return st === "rollback-asked";
  return true;
}

export const fixLine = (id: string, vars = {}) =>
  marketingClientLine(`search-fix.${id}`, vars);

type Tell = Pick<SearchPorts, "tell">;
const say = (o: SearchOrder, p: Tell, id: string, at: string,
  vars = {}) => p.tell?.(o, `search/${o.id}/fix-${id}`, "stage",
  fixLine(id, vars), at, searchPreviewLink(o));

/** The client's answer in the app: yes, no, or put it back. The yes is
 * kept on the order and nothing is written here. */
export async function fixAct(o: SearchOrder, p: Tell, at: string,
  act: "yes" | "no" | "rollback", by = "client"):
  Promise<{ ok: true } | { ok: false; why: string }> {
  const st = o.fix;
  if (act === "rollback") {
    if (st?.status !== "applied") return { ok: false,
      why: "nothing is applied to put back" };
    st.status = "rollback-asked";
    return { ok: true };
  }
  if (st?.status !== "offered") return { ok: false,
    why: "nothing waits for your answer" };
  o.done.push("fix-approval");
  if (act === "yes") { st.status = "yes"; st.by = by; return { ok: true }; }
  st.status = "declined";
  await say(o, p, "declined", at);
  return { ok: true };
}

const fail = (r: Refusal) => new Error(`${r.code}: ${r.message}`);

/** The agent steps of the lane. A step that cannot go through throws,
 * and the machine tries it again on the next tick. */
export async function fixRun(o: SearchOrder, p: SearchPorts, id: string,
  at: string): Promise<boolean> {
  if (id === "fix-proposal") return propose(o, p, at);
  const st = o.fix!;
  const tools = await p.fixes?.(o.client);
  if (!tools) throw new Error("the client's WordPress is not available");
  if (id === "fix-apply") {
    // what will be written, not what stands on the site now
    const why = marketingContactRefusal([JSON.stringify(st.fix!.set,
      (k, v) => k === "before" ? undefined : v as unknown)],
    await p.publicOf?.(o.client) ?? []);
    if (why) throw new Error(why);
    const a = await approveFix(tools.ports, o.client, st.fix!,
      st.by ?? "client");
    if (!a.ok) throw fail(a);
    st.fix = a.fix;
    const r = await applyFix(tools.ports, o.client, st.fix);
    if (!r.ok) throw fail(r);
    st.status = r.done ? "applied" : r.rolledBack ? "rolled-back" : "check";
    await say(o, p, r.done ? "applied" : r.rolledBack ? "rolledBack"
      : "check", at);
  } else {
    const r = await rollbackFix(tools.ports, o.client, st.fix!);
    if (!r.ok) throw fail(r);
    st.status = r.done ? "rolled-back" : "check";
    await say(o, p, r.done ? "undone" : "check", at);
  }
  return true;
}

async function propose(o: SearchOrder, p: SearchPorts, at: string) {
  const tools = await p.fixes?.(o.client);
  if (!tools) {
    o.fix = { status: "none", note: "no WordPress is connected" };
    return true;
  }
  const r = await tools.propose(o);
  if (!r.ok && r.code === "nothing-to-fix") {
    o.fix = { status: "none", note: r.message };
    return true;
  }
  if (!r.ok) throw fail(r);
  o.fix = { status: "offered", at, fix: r.fix, shown: r.shown,
    left: r.left };
  await say(o, p, "offer", at, { count: r.shown.length });
  return true;
}
