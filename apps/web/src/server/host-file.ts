// The host on disk: a run folder, as the pilot leaves it. The only
// file of the application that knows what a run folder is.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { openFileHost } from "@payroll/marketing-host-file";
import { MarketingSigner } from "@payroll/contract";
import { watchAppLostRulings }
  from "@payroll/marketing-host-prod/order-words";
import type { DevPerson, HostKit, RunNote, ToolNote } from "./kit";
import { realClock } from "./clock";
import { noConnect, scriptedConnect } from "./connect";
import { buildServices } from "./services-build";
import { withEvidence } from "./visual-evidence";

type Ev = Record<string, any>;

function lines(file: string): Ev[] {
  return readFileSync(file, "utf8").split("\n").filter((l) => l !== "")
    .flatMap((l) => { try { return [JSON.parse(l) as Ev]; }
      catch { return []; } });
}

function lookOf(e: Ev): { look?: number; pictures?: string[] } {
  if (e.name !== "site_look" || e.accepted !== true) return {};
  const text = String(e.answer ?? "");
  const n = /"look":\s*(\d+)/.exec(text);
  const refs = [...text.matchAll(/"ref":\s*"([^"]+)"/g)]
    .map((m) => m[1] as string);
  return { ...(n ? { look: Number(n[1]) } : {}), pictures: refs };
}

function noteOf(attempt: number, events: Ev[]): RunNote {
  const start = events.find((e) => e.kind === "start") ?? {};
  const end = events.find((e) => e.kind === "end");
  const tools: ToolNote[] = events.filter((e) => e.kind === "tool")
    .map((e) => ({ at: e.at, name: e.name, accepted: e.accepted === true,
      ...(e.refusal ? { refusal: String(e.refusal) } : {}), ms: e.ms ?? 0,
      images: e.images ?? [], ...lookOf(e) }));
  return { attempt, model: start.model ?? "", startedAt: start.at ?? "",
    ...(end ? { endedAt: end.at } : {}),
    state: end?.state ?? "cut-short", reason: end?.reason ?? "",
    turns: end?.turns ?? 0, seconds: end?.seconds ?? 0,
    costMicros: end?.costMicros ?? 0,
    tools };
}

function notesIn(folder: string, task: string): RunNote[] {
  const dir = path.join(folder, "pilot", "runs");
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.startsWith(`${task}.`)
    && f.endsWith(".jsonl"))
    .sort((a, b) => Number(a.split(".")[1]) - Number(b.split(".")[1]))
    .map((f, i) => noteOf(i + 1, lines(path.join(dir, f))));
}

/** The people of `decisions.json`, and the operator. */
function peopleIn(folder: string): DevPerson[] {
  const operator: DevPerson = { key: "operator", client: null,
    signer: { userId: "u-operator", name: "Operator",
      role: "operator" } as MarketingSigner };
  const file = path.join(folder, "decisions.json");
  if (!existsSync(file)) return [operator];
  const d = JSON.parse(readFileSync(file, "utf8")) as
    { client?: string; people?: Record<string, unknown> };
  const found = Object.entries(d.people ?? {}).flatMap(([k, v]) => {
    const s = MarketingSigner.safeParse(v);
    return s.success && d.client && s.data.role !== "operator"
      ? [{ key: k, signer: s.data, client: d.client }] : [];
  });
  return [operator, ...found];
}

/** Opens the host kept in `folder`. */
export async function openFileKit(folder: string):
  Promise<HostKit | { error: string }> {
  // the pilot keeps the host in `host/`, beside its own notes
  const r = await openFileHost(path.join(folder, "host"),
    { clock: realClock() });
  if (!r.ok) return { error: `${r.code}: ${r.message}` };
  const { host } = r;
  watchAppLostRulings(host.ports,
    process.env["MARKETING_OPERATOR_CLIENT"]);
  return {
    ports: withEvidence(host.ports),
    capabilities: { billing: host.capabilities.billing,
      adapter: host.capabilities.adapter, link: host.capabilities.link,
      run: host.capabilities.run },
    services: buildServices(host.ports, host.capabilities),
    signIn: (p) => {
      const s = host.test.identity.signIn(p.signer, p.client);
      return s.ok ? { ok: true, session: s.session }
        : { ok: false, message: s.message };
    },
    signOut: (s) => { host.test.identity.signOut(s); },
    connect: process.env.MARKETING_CONNECT === "scripted"
      && process.env.NODE_ENV !== "production"
      ? scriptedConnect({ cap: host.capabilities.link,
        now: () => new Date().toISOString(),
        link: (cap, c, i) => host.ports.connector.link(cap, c,
          i as never) as never,
        unlink: (c, p) => host.ports.connector.unlink(
          host.capabilities.link, c, p as never) as never })
      : noConnect("not connected: a run folder has no platform sign-in"),
    people: () => peopleIn(folder),
    notes: (_client, task) => notesIn(folder, task),
    close: () => host.close(),
  };
}
