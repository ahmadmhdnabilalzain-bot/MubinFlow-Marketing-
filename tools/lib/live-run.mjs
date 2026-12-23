// The live harness (LEDGER 4sm, 4ts): lists the owner-held rows of
// org/workflow-gaps.json, what proves each, the model and seat it
// would call and what it should cost, and says why a live run is
// refused while the owner's hold stands. The calls themselves are in
// live-run-exec.mjs and go only through the knowledge door.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { judgingHeld } from "./judging-hold.mjs";
import { readSpend } from "./spend.mjs";
import { aliasOf } from "./claude-ask.mjs";
import { estimateSeatUsd } from "./seat-cost.mjs";
import { TABLE } from "./live-run-table.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(
  import.meta.url)), "..", "..");
const json = (root, ...p) => JSON.parse(fs.readFileSync(path.join(root,
  ...p), "utf8"));

/** Every row the owner holds, joined to what runs it. A row with no
 * entry in the table is named `unmapped`: it is listed, never run. */
export function ownerRows(root = ROOT) {
  const gaps = json(root, "org", "workflow-gaps.json").rows;
  return gaps.filter((r) => r.blocker === "owner").map((r) => {
    const t = TABLE[r.id];
    return { id: r.id, journey: r.journey, step: r.step,
      ruling: r.ruling ?? "", gap: (r.gap ?? []).join(" "),
      kind: t ? (t.kind ?? "model") : "unmapped",
      judging: !!t?.judging, service: t?.service ?? null,
      proof: t?.proof ?? (t ? `nothing to run: ${t.awaits}`
        : "no live path is defined for this row"),
      awaits: t?.awaits ?? null, calls: t?.calls ?? [] };
  });
}

/** The model a call runs on: the seat's (or role's) entry in
 * org/runtime.json. Null when the file names none. */
export function modelOf(root, call) {
  const rt = json(root, "org", "runtime.json");
  const key = call.seat ?? call.role;
  return rt.models?.[key] ?? rt.seats?.[key] ?? null;
}

/** Mean cost of a finished Anthropic call by model alias, from the
 * door's spend history (spend/*.jsonl). */
export function history(root = ROOT) {
  const by = {};
  for (const l of readSpend(path.join(root, "spend"))) {
    if (l.provider !== "anthropic" || l.outcome !== "ok") continue;
    if (typeof l.costUsd !== "number") continue;
    (by[aliasOf(l.model ?? "")] ??= []).push(l.costUsd);
  }
  return Object.fromEntries(Object.entries(by).map(([a, v]) =>
    [a, { n: v.length, mean: v.reduce((s, x) => s + x, 0) / v.length }]));
}

/** The cost expected of a row: history first, else the seat-cost
 * estimate (the cold one, held high). An expectation, never a cap. */
export function estimate(row, root, hist = history(root)) {
  let usd = 0; let basis = row.calls.length ? "history" : "no model call";
  for (const c of row.calls) {
    const alias = aliasOf(modelOf(root, c) ?? "");
    if (hist[alias]) usd += hist[alias].mean;
    else {
      usd += estimateSeatUsd(alias, "", c.task);
      basis = "seat-cost estimate (no history)";
    }
  }
  return { usd: Math.round(usd * 1e4) / 1e4, basis };
}

/** The plan: one entry per owner-held row. */
export function plan(root = ROOT) {
  const hist = history(root);
  return ownerRows(root).map((r) => ({ ...r,
    calls: r.calls.map((c) => ({ role: c.role, step: c.step,
      model: modelOf(root, c), seat: c.seat ?? c.role })),
    cost: estimate(r, root, hist), holds: holds(r, root) }));
}

/** Why a live run of the row is refused now: [] when nothing holds
 * it. The judging hold file (org/judging-hold.json, read by
 * judgingHeld) is the owner's record of 4sm: only the owner lifts it. */
export function holds(row, root = ROOT) {
  const out = [];
  if (row.kind === "unmapped") out.push("no live path is defined");
  if (row.kind === "owner-input") {
    out.push(`waits for the owner: ${row.awaits}`);
  }
  if (row.kind !== "model") return out;
  const held = judgingHeld(root);
  if (row.judging && held) out.push("judging is held by the owner "
    + "(4oj, 4ok): this row needs judging");
  if (/4sm/.test(`${row.ruling} ${row.gap}`) && held) {
    out.push("the owner's 4sm hold stands: judging is lifted only when "
      + "the lead reports all built and tested and the owner agrees");
  }
  return out;
}

const pad = (s, n) => String(s).padEnd(n);

/** The plan as plain lines for the terminal. */
export function planText(rows) {
  const out = [`${rows.length} owner-held rows (org/workflow-gaps.json)`];
  let sum = 0;
  for (const r of rows) {
    sum += r.cost.usd;
    const m = r.calls.map((c) => `${c.seat}=${c.model}`).join(", ");
    out.push("", `${pad(r.id, 8)} ${r.journey} / ${r.step} [${r.kind}]`,
      `  proves: ${r.proof}`,
      `  calls: ${m || "none (no model step)"}`,
      `  cost: USD ${r.cost.usd.toFixed(4)} (${r.cost.basis})`,
      `  now: ${r.holds.length ? `refused: ${r.holds[0]}` : "can run"}`);
  }
  out.push("", `Total expected: USD ${sum.toFixed(4)} (an expectation, `
    + "not a cap, 4ui)");
  return out.join("\n");
}
