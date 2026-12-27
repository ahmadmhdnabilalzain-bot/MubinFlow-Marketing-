// The interview as it stands, made examinable: the real chat service,
// the real agents and file reader, ports held in memory.
import { marketingChatKey, type MarketingIntakeService }
  from "@payroll/contract";
import {
  marketingIntakeChat, MARKETING_NO_LIST_SHOWN, marketingIntakeRelease,
  marketingMemoryHost,
  type MarketingSocialAnswers, type MarketingWatchNotice,
} from "@payroll/marketing/marketing";
import {
  runnerIntakeSeats,
  type IntakeAgentsConfig,
} from "@payroll/marketing-runner";
import { tmpdir } from "node:os";
import { chatPictures } from "@payroll/marketing-pilot";
import { createIntakeReader, sdkSee }
  from "@payroll/marketing-intake-reader";
import type { PracticeClient } from "./client";
import type { Interview, Said } from "./converse";
import { asSeat } from "./sessions";

export function todaysInterview(cfg: IntakeAgentsConfig,
  client: PracticeClient, watched: boolean) {
  const seats = runnerIntakeSeats(cfg);
  const { stats } = seats;
  const host = marketingMemoryHost({ start: new Date().toISOString() });
  const social = new Map<string, MarketingSocialAnswers>();
  const notices: MarketingWatchNotice[] = [];
  // how long each reading of the watch took
  const watchMs: number[] = [];
  // each seat carries its own knowledge and is billed as itself
  const seat = <A extends unknown[], R>(role: string,
    run: (...a: A) => Promise<R>) => (...a: A) =>
    asSeat(role, client.service, () => run(...a));
  const read = seat("account-manager", seats.watch);
  const timed: typeof read = async (i) => {
    const t0 = Date.now();
    try { return await read(i); } finally { watchMs.push(Date.now() - t0); }
  };
  const chat = marketingIntakeChat({ ports: host.ports,
    pictures: chatPictures(host.ports.files, tmpdir()),
    agent: seat("client-onboarding", seats.agent),
    reviewer: seat("account-manager",
      seats.reviewer),
    ruler: seats.ruler,
    release: marketingIntakeRelease({ kindOf: () => "practice",
      problems: async () => [] }),
    reader: createIntakeReader({ see: sdkSee() }).reader,
    social: { read: async (_c, o) => social.get(o),
      write: async (_c, o, a) => { social.set(o, a); return { ok: true }; } },
    ...(watched ? { watch: { read: timed,
      notify: async (n: MarketingWatchNotice) => { notices.push(n); } } }
      : {}) });
  const service = client.service as MarketingIntakeService;
  const ref = service === "website" ? client.id
    : marketingChatKey(client.id, service);
  const said = (r: { ok: boolean; say?: string; code?: string;
    message?: string }): Said => r.ok ? { ok: true, say: r.say ?? "" }
    : { ok: false, code: r.code ?? "refused", message: r.message ?? "" };
  const sent: { name: string; content: string }[] = [];
  const interview: Interview = {
    start: async () => said(await chat.start({ client: client.id,
      order: `o-${client.id}`, service })),
    say: async (words, files) => {
      for (const f of files) sent.push({ name: f.name,
        content: new TextDecoder().decode(f.bytes) });
      return said(files.length ? await chat.upload(ref, files, words)
        : await chat.reply(ref, words));
    },
    approve: async () => said(await chat.approve(ref, MARKETING_NO_LIST_SHOWN)),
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
