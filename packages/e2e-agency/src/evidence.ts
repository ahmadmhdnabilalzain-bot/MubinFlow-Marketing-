// What the run saw, gathered once, so each finding can say what it
// rests on. Nothing here is a claim: each is read from the run.
import { readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { CLIENT, PEOPLE } from "./client";
import { ROOT, documents, type Ctx } from "./chain";

const WHERE = ["marketing", "pilot", "worker-service", "host-prod"];
const GATES = ["marketing-arabic-check", "marketing-reader-panel",
  "marketing-stranger-test"];

/** Which of the host's packages depend on an automated Arabic or logo
 * check. */
export function gateDependencies(): string[] {
  const out: string[] = [];
  for (const w of WHERE) {
    const j = JSON.parse(readFileSync(path.join(ROOT, "packages", w,
      "package.json"), "utf8")) as { dependencies?: Record<string, string> };
    for (const g of GATES) {
      if (j.dependencies?.[`@payroll/${g}`]) out.push(`${w}:${g}`);
    }
  }
  return out;
}

/** Whether the profile and the intake take the client's local address. */
export async function localAddress(c: Ctx) {
  const s = c.p.host.test.identity.signIn(PEOPLE.owner, CLIENT);
  const saved = s.ok ? await c.p.intake.saveDetails({ session: s.session,
    client: CLIENT, website: c.site }) : { ok: false, message: "sign-in" };
  return { profile: z.httpUrl().safeParse(c.site).success,
    intake: saved.ok ? "taken" : String((saved as { message?: string })
      .message) };
}

/** The tasks that ended blocked, with their reasons. */
export async function blocked(c: Ctx) {
  const l = await c.p.ports.store.list(CLIENT, "task");
  return !l.ok ? [] : l.records.map((r) => r.record).filter((t) =>
    t.state === "blocked" || t.state === "failed").map((t) => `${
    t.agent} ${t.step} ${t.artifact}: ${t.state} ${t.blockedReason ?? ""}`);
}

/** The artifacts of a kind the client holds. */
export async function held(c: Ctx, artifacts: string[]) {
  const d = await documents(c.p);
  return artifacts.filter((a) => d.some((x) => x.artifact === a));
}

/** Who reviewed the Arabic piece's copy: the agents that gave a
 * verdict on it. */
export async function reviewersOf(c: Ctx, key: string) {
  const l = await c.p.ports.store.list(CLIENT, "document", (d) =>
    d.envelope.artifact === "copy-deliverable" && d.key === key);
  const e = l.ok ? l.records[0]?.record.envelope : undefined;
  return (e?.reviews ?? []).map((r) => String((r as { by?: string }).by
    ?? (r as { reviewer?: string }).reviewer ?? "?"));
}

/** The tasks of the agents that would make and export a picture. */
export async function makerTasks(c: Ctx) {
  const l = await c.p.ports.store.list(CLIENT, "task");
  return !l.ok ? [] : l.records.map((r) => r.record).filter((t) =>
    ["graphic-designer", "generation-specialist"].includes(t.agent))
    .map((t) => `${t.agent} ${t.step} ${t.artifact}`);
}
