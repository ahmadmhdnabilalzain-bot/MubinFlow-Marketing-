// A rig for the social month (LEDGER 4wm): a paid order on fake
// makers, a clock the test moves, and the messages it queued.
import { alarmStore } from "./social-alarm-store";
import { JOBS } from "../src/jobs-table";
import { socialOrderJobs } from "../src/social-order";
import { SERVICE_DEFAULTS } from "../src/settings";
import { memoryRecords } from "../src/records";
import { queuedMessages } from "../src/client-messages";
import { sending } from "./sender-kit";
import type { JobPorts } from "../src/types";
import type { Best, Mix } from "../src/social-calendar";
import type { Kept } from "../src/social-order-ctx";
import type {
  ClientAct, SocialFacts, SocialOrderPorts, SocialPiece,
} from "../src/social-order-types";

export const T0 = Date.parse("2026-12-21T08:00:00Z");
export const HOUR = 3_600_000;
export const PLATFORMS = ["instagram", "tiktok", "linkedin"];
export const MIX1: Mix = { static: 3, carousel: 3, motion: 3,
  cinematic: 3 };
export const MIX2: Mix = { static: 6, carousel: 6, motion: 6,
  cinematic: 6 };

const FORM_KIND = (f: string) => f === "static" ? "post"
  : f === "carousel" ? "carousel" : "reel";

/** The pieces a month holds, by the package's mix. */
export function monthPieces(mix: Mix): SocialPiece[] {
  const forms = ["static", "carousel", "motion", "cinematic"] as const;
  const out: SocialPiece[] = [];
  for (const f of forms) {
    for (let k = 0; k < mix[f]; k++) {
      const id = `p${out.length + 1}`;
      out.push({ id, kind: FORM_KIND(f) as SocialPiece["kind"],
        platform: PLATFORMS[out.length % PLATFORMS.length]!,
        day: "2026-12-24", hashtags: ["#bakery", "#Dubai"],
        caption: { en: `Fresh bread ${id}`, ar: `خبز طازج ${id}` },
        standIn: false,
        // a made video has its film, and lists it among its files
        ...(f === "motion" || f === "cinematic" ? { form: f,
          files: [`${id}.mp4`, `${id}.png`], film: { file: `${id}.mp4` } }
          // a carousel records the frames drawn and has a file for each
          : f === "carousel" ? { files: [`${id}.png`, `${id}-2.png`],
            design: { slides: 2 } } : { files: [`${id}.png`] }) });
    }
  }
  return out;
}

export type Kit = { mix: Mix; firstDay?: string; paid?: boolean;
  held?: (p: SocialPiece) => string[]; at?: string; best?: Best;
  /** Script-first ports (4xa): a plan, then videos on approval. */
  plan?: boolean;
  /** The order id, when it matters. */
  order?: string;
  /** Makes the writer's checks on an edited script fail. */
  badScript?: (text: string) => string[];
  regulated?: boolean;
  /** False while the mail sender is down. */
  sender?: () => boolean;
  /** What the store answers for the client's settings. */
  settings?: () => unknown;
};

const isVid = (p: SocialPiece) => p.kind === "reel";

/** The month plan: a video is only its script, nothing made. */
export function planPieces(mix: Mix): SocialPiece[] {
  return monthPieces(mix).map((p) => isVid(p) ? { id: p.id, kind: p.kind,
    platform: p.platform, day: p.day, caption: p.caption, files: [],
    standIn: false, ...(p.hashtags ? { hashtags: p.hashtags } : {}),
    hook: { en: `Hook ${p.id}`, ar: `بداية ${p.id}` },
    form: (Number(p.id.slice(1)) % 2 ? "motion" : "cinematic") as
      "motion" | "cinematic",
    script: { en: `Script ${p.id}`, ar: `نص ${p.id}` } } : p);
}

export function monthRig(o: Kit) {
  const mix = o.mix;
  const count = Object.values(mix).reduce((a, b) => a + b, 0);
  const facts: SocialFacts = { briefConfirmed: true, paid: o.paid ?? true,
    regulated: o.regulated ?? false, count, business: "Kestrel Bakery",
    perPeriod: mix,
    paidAt: new Date(T0).toISOString(),
    ...(o.firstDay ? { firstDay: o.firstDay } : {}) };
  const acts: ClientAct[] = [];
  const calls = { make: 0, senior: 0, firstDay: "" as string | undefined,
    plan: 0, video: [] as string[], videoScripts: {} as Record<string,
      string>, checked: [] as string[], prompts: [] as string[] };
  const ports: SocialOrderPorts = {
    orders: async () => [o.order ?? "o1"], facts: async () => facts,
    ...(o.best ? { bestHours: async () => o.best } : {}),
    makeSet: async (_c, _o, _n, _at, firstDay) => { calls.make++;
      calls.firstDay = firstDay;
      return { ok: true, pieces: monthPieces(mix) }; },
    ...(o.plan ? {
      makePlan: async (_c: string, _o: string, _n: number, _at: string,
        firstDay?: string) => { calls.plan++; calls.firstDay = firstDay;
        return { ok: true as const, pieces: planPieces(mix) }; },
      makeVideo: async (_c: string, _o: string, p: SocialPiece,
        script: { en: string; ar: string }) => { calls.video.push(p.id);
        calls.videoScripts[p.id] = script.en; calls.prompts.push(script.en);
        return { ...p, files: [`${p.id}.mp4`], film: { file: `${p.id}.mp4` },
          standIn: false }; },
      checkScript: async (_c: string, _o: string, p: SocialPiece,
        text: string) => { calls.checked.push(`${p.id}:${text}`);
        const why = (o.badScript ?? (() => []))(text);
        return why.length ? { ok: false as const, reasons: why }
          : { ok: true as const, script: { en: text, ar: `ar:${text}` } }; },
    } : {}),
    senior: async (_c, _o, p) => { calls.senior++;
      const why = (o.held ?? (() => []))(p);
      return why.length ? { ok: false, reasons: why } : { ok: true }; },
    repair: async (_c, _o, p) => p,
    revise: async (_c, _o, p) => p,
    acts: async () => acts.splice(0), settle: async () => {},
    deliver: async () => ({ ok: true, ref: "zips/x.zip",
      sha256: "a".repeat(64) }) };
  let t = T0;
  const rec = sending(memoryRecords(), o.sender);
  const e = { records: rec, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { socialOrders: ports } as JobPorts,
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: alarmStore({ settings: o.settings,
        list: async () => ({ ok: true, records: [] }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) }) } } } as never;
  const row = JOBS.find((j) => j.id === "social-order")!;
  const store = (e as { host: { ports: { store: ReturnType<
    typeof alarmStore> } } }).host.ports.store;
  /** The held row a piece waits on. */
  const heldRow = async (piece: string) => {
    const kept = await rec.get<Kept>("social-order", "demo-bakery/o1");
    const note = kept!.pieces.find((p) => p.id === piece)!.talkHeld![0]!;
    const got: any = await store.get("demo-bakery", "alarm",
      `talk-held/${note.alarm}`);
    return got.record as { subject: string; figures: string;
      closedAt?: string };
  };
  return { store, heldRow, rec, facts, calls, acts, ports,
    now: () => new Date(t).toISOString(),
    tick: () => socialOrderJobs(e, row, "demo-bakery",
      new Date(t).toISOString(), "Asia/Dubai"),
    hours: (h: number) => { t += h * HOUR; },
    msgs: () => queuedMessages(rec, "demo-bakery"),
    keys: async () => (await queuedMessages(rec, "demo-bakery")).map(
      (x) => x.key.replace("social/o1/", "")),
    state: () => rec.get<Kept>("social-order", "demo-bakery/o1") };
}
