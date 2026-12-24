// The interview as it stands, made examinable: the real chat service,
// the real agents and file reader, ports held in memory.
import { marketingChatKey, type MarketingIntakeService }
  from "@payroll/contract";
import {
  marketingIntakeChat, marketingIntakeRelease, marketingMemoryHost,
  type MarketingSocialAnswers, type MarketingWatchNotice,
} from "@payroll/marketing/marketing";
import {
  newStats, runnerIntakeAgent, runnerIntakeLooker, runnerIntakeReviewer,
  runnerIntakeWatch,
  type IntakeAgentsConfig,
} from "@payroll/marketing-runner";
import { createIntakeReader, sdkSee }
  from "@payroll/marketing-intake-reader";
import type { PracticeClient } from "./client";
import type { Interview, Said } from "./converse";
import { asSeat } from "./sessions";

export function todaysInterview(cfg: IntakeAgentsConfig,
  client: PracticeClient, watched: boolean) {
  const stats = newStats();
  const host = marketingMemoryHost({ start: new Date().toISOString() });
  const social = new Map<string, MarketingSocialAnswers>();
  const notices: MarketingWatchNotice[] = [];
  // how long each reading of the watch took
  const watchMs: number[] = [];
  // each seat carries its own knowledge and is billed as itself
  const seat = <A extends unknown[], R>(role: string,
    run: (...a: A) => Promise<R>) => (...a: A) =>
    asSeat(role, client.service, () => run(...a));
  const read = seat("account-manager", runnerIntakeWatch(cfg, stats));
  const timed: typeof read = async (i) => {
    const t0 = Date.now();
    try { return await read(i); } finally { watchMs.push(Date.now() - t0); }
  };
  const chat = marketingIntakeChat({ ports: host.ports,
    agent: seat("client-onboarding", runnerIntakeAgent(cfg, stats)),
    reviewer: seat("account-manager",
      runnerIntakeReviewer(cfg, stats)),
    looker: seat("client-onboarding", runnerIntakeLooker(cfg, stats)),
    release: marketingIntakeRelease({ kindOf: () => "practice",
      problems: async () => [] }),
    reader: createIntakeReader({ see: sdkSee(cfg.model) }).reader,
    social: { read: async (_c, o) => social.get(o),
      write: async (_c, o, a) => { social.set(o, a); return { ok: true }; } },
    ...(watched ? { watch: { read: timed,
      notify: async (n: MarketingWatchNotice) => { notices.push(n); } } }
      : {}) });
  const service = client.service as MarketingIntakeService;
  const ref = service === "website" ? client.id
    : marketingChatKey(client.id, service);
  type Reply = { ok: boolean; say?: string; code?: string;
    message?: string };
  // the live app names the job around the whole turn, the file reader
  // included, and shows the record: a refused turn's honest line too
  const turn = async (run: () => Promise<Reply>): Promise<Said> => {
    const r = await asSeat("client-onboarding", client.service, run);
    if (r.ok) return { ok: true, say: r.say ?? "" };
    const held = await chat.state(ref);
    const last = held.ok ? held.record.turns.at(-1) : undefined;
    return last?.from === "agent" ? { ok: true, say: last.text }
      : { ok: false, code: r.code ?? "refused", message: r.message ?? "" };
  };
  const sent: { name: string; content: string }[] = [];
  const interview: Interview = {
    start: () => turn(() => chat.start({ client: client.id,
      order: `o-${client.id}`, service })),
    say: async (words, files) => {
      for (const f of files) sent.push({ name: f.name,
        content: new TextDecoder().decode(f.bytes) });
      return turn(() => files.length ? chat.upload(ref, files, words)
        : chat.reply(ref, words));
    },
    approve: () => turn(() => chat.approve(ref)),
    safeRoad: async () => {
      const r = await chat.state(ref);
      return r.ok && r.record.safeRoad !== undefined;
    },
    filed: async () => {
      const r = await chat.state(ref);
      if (!r.ok) throw new Error(`state: ${r.message}`);
      const s = r.record;
      return { safeRoad: s.safeRoad !== undefined, files: sent, brief: {
        status: s.status, answers: s.floor, brief: s.brief,
        deliverables: s.deliverables?.list, positioning: s.positioning,
        benchmarks: s.benchmarks, direction: s.directionPicked,
        assetsMissing: s.assetsMissing, social: social.get(s.order) } };
    },
  };
  return { interview, stats, notices, watchMs };
}
