// The social content order's own form and briefing record (LEDGER 4uk,
// 4ul, 4um, 4uo), read through one small adapter so the record can
// change without the ports changing. Written by the order's front (not
// by this unit); read here for the size of the package and what the
// makers are told. The service schedules and publishes; it does not
// reply to comments or DMs (that is the ads service), and every piece
// is also shared as a story. The writer and its checks sit beside the
// reader (SOC-17): the form is filed once per order, and holds no
// price (4ro).
import path from "node:path";
import {
  fileRecords, firstDayFault, floorOf, splitFault, VIDEOS, withSplit,
  type ServiceRecords,
} from "@payroll/marketing-worker-service";
import packages from "../../../org/packages.json";
import { dialectTyped } from "../../../tools/lib/social-dialect.mjs";
import { languagesOf, type Lang }
  from "../../../tools/lib/social-languages.mjs";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";

export const FORM_COLLECTION = "social-form";

export type SocialForm = {
  /** Platforms the client ticked, with their handles. */
  platforms: { platform: string; handle: string }[];
  /** The preset goal the client chose. */
  goal: string;
  /** 1 = 12 pieces a month, 2 = 24 (5dj). */
  package: 1 | 2;
  /** The first publishing day, a Gulf date, at least 5 UAE working
   * days after payment (4wm, 4xb). */
  firstDay?: string;
  /** Package 2 only: how the 12 videos split (5dj). */
  videoSplit?: { motion: number; cinematic: number };
  /** What the open briefing conversation collected. */
  answers: {
    /** Asked by the client; none means English alone (4yz). */
    languages?: Lang[];
    /** An Arabic dialect asked for on the form (5bf, 4rh). */
    dialect?: string;
    /** The client's own photos and material, by name. */
    material?: string[];
    music?: "none" | "no-lyrics" | "calm" | { other: string };
    voiceover?: { voice: "male" | "female"; language: string;
      /** Whatever dialect the client names, for Arabic. */
      dialect?: string };
    notes?: string };
};

type Month = { static: number; carousel: number; motion: number;
  cinematic: number };
const PKG = (n: 1 | 2) => packages.packages.find(
  (p) => p.id === `social-package-${n}`)!;

/** The pieces of a package month and its mix, from org/packages.json,
 * the client's video split in place of the default (4wn). */
export function mixForForm(f: Pick<SocialForm, "package"
  | "videoSplit">): Month {
  const m = { ...PKG(f.package).perPeriod };
  return f.package === 2 ? withSplit(m, f.videoSplit) as Month : m;
}

/** The form of an order, or undefined while the front has not filed
 * one. */
export async function readSocialForm(r: ServiceRecords, client: string,
  order: string): Promise<SocialForm | undefined> {
  return r.get<SocialForm>(FORM_COLLECTION, `${client}/${order}`);
}

/** The pieces of a package's month (5dj): 12 or 24. A month is made
 * whole, so the period's days do not change the count. */
export const piecesForPackage = (pkg: 1 | 2, _days?: number) =>
  PKG(pkg).piecesPerMonth;

/** The platforms a client may tick, as the content service posts to
 * them. */
export const SOCIAL_PLATFORMS = ["instagram", "facebook", "tiktok",
  "youtube", "x", "linkedin", "snapchat", "google-business-profile",
  "threads"] as const;

/** The preset goals a client picks from (never typed free). */
export const SOCIAL_GOALS = ["awareness", "followers", "enquiries",
  "orders", "footfall", "launch"] as const;

/** What the form's page sends: the ticked platforms with their
 * handles, one goal, one package. */
export type SocialFormInput = {
  platforms: { platform: string; handle: string }[];
  goal: string; package: number;
  /** The first publishing day the client chose (4wm). */
  firstDay?: string;
  /** Package 2: motion and cinematic reels of the 12 videos (5dj). */
  videoSplit?: { motion: number; cinematic: number };
  /** `["en"]` when left out; `["ar"]` or `["en", "ar"]` if asked. */
  languages?: string[];
  /** An Arabic dialect for words on screen and captions, if any. */
  dialect?: string };

export type FormCheck =
  | { ok: true; form: SocialForm }
  | { ok: false; code: "no-platform" | "bad-platform" | "missing-handle"
    | "bad-handle" | "bad-goal" | "bad-package" | "bad-first-day"
    | "bad-split" | "bad-language" | "already-filed"
    | "not-connected"; field?: string; message: string };

const HANDLE = /^[\p{L}\p{N}._ -]{2,60}$/u;
const INSTAGRAM = /^[a-z0-9._]{1,30}$/i;
const bad = (code: Extract<FormCheck, { ok: false }>["code"],
  message: string, field?: string): FormCheck =>
  ({ ok: false, code, message, ...(field ? { field } : {}) });

/** A handle as typed: no leading "@", no spaces at the ends. */
export const cleanHandle = (h: string) => h.trim().replace(/^@+/, "")
  .trim();

/** The checks of a form: at least one known platform, each with a
 * handle (not a link), a preset goal, package 1 or 2. Returns the
 * record to file, which carries no price and no free text. */
export function checkSocialForm(i: SocialFormInput,
  now: string = new Date().toISOString()): FormCheck {
  if (i.platforms.length === 0) {
    return bad("no-platform", "tick at least one platform");
  }
  const seen = new Set<string>();
  const platforms: SocialForm["platforms"] = [];
  for (const p of i.platforms) {
    if (!(SOCIAL_PLATFORMS as readonly string[]).includes(p.platform)
      || seen.has(p.platform)) {
      return bad("bad-platform", "that platform is not offered",
        p.platform);
    }
    seen.add(p.platform);
    const handle = cleanHandle(p.handle);
    if (handle === "") {
      return bad("missing-handle", "give the handle for this platform",
        p.platform);
    }
    if (!HANDLE.test(handle)) {
      return bad("bad-handle", "give the handle, not a link", p.platform);
    }
    // the form is filed once: an Instagram name the study cannot read
    // would fail the study with no way to file again
    if (p.platform === "instagram" && !INSTAGRAM.test(handle)) {
      return bad("bad-handle", "give the Instagram name: letters, "
        + "numbers, dots and underscores, up to 30", p.platform);
    }
    platforms.push({ platform: p.platform, handle });
  }
  if (!(SOCIAL_GOALS as readonly string[]).includes(i.goal)) {
    return bad("bad-goal", "choose one of the goals", "goal");
  }
  if (i.package !== 1 && i.package !== 2) {
    return bad("bad-package", "choose a package", "package");
  }
  if (i.firstDay !== undefined) {
    // before payment: 5 UAE working days after now is the earliest
    const why = firstDayFault(i.firstDay, floorOf(now), false);
    if (why) return bad("bad-first-day", why, "firstDay");
  }
  if (i.videoSplit !== undefined) {
    if (i.package !== 2) return bad("bad-split", "only package 2 has a "
      + "choice of reels", "videoSplit");
    const why = splitFault(i.videoSplit.motion, i.videoSplit.cinematic,
      VIDEOS);
    if (why) return bad("bad-split", why, "videoSplit");
  }
  let languages: Lang[] | undefined;
  if (i.languages !== undefined) {
    try { languages = languagesOf(i); } catch {
      return bad("bad-language", "choose English, Arabic or both",
        "languages");
    }
  }
  if ((i.dialect?.trim().length ?? 0) > 40) {
    return bad("bad-language", "name the dialect in a few words", "dialect");
  }
  const dialect = dialectTyped(i.dialect);
  return { ok: true, form: { platforms, goal: i.goal,
    package: i.package, ...(i.firstDay ? { firstDay: i.firstDay } : {}),
    ...(i.videoSplit ? { videoSplit: { ...i.videoSplit } } : {}),
    answers: { ...(languages ? { languages } : {}),
      ...(dialect ? { dialect } : {}) } } };
}

/** Records that can file a key only when it is absent, in one step
 * (the database's). */
export type OnceRecords = ServiceRecords & { putIfAbsent?(
  collection: string, key: string, value: unknown): Promise<boolean> };

const gates = new Map<string, Promise<boolean>>();

/** The compare-and-set of the form: true for the one filing that
 * wins. Records without one (files, memory) are guarded inside this
 * process, one filing at a time per key. */
async function fileOnce(r: OnceRecords, key: string, form: SocialForm):
Promise<boolean> {
  if (r.putIfAbsent) return r.putIfAbsent(FORM_COLLECTION, key, form);
  const run = (gates.get(key) ?? Promise.resolve(false)).catch(() => false)
    .then(async () => {
      if (await r.get(FORM_COLLECTION, key)) return false;
      await r.put(FORM_COLLECTION, key, form);
      return true;
    });
  gates.set(key, run);
  return run;
}

/** Files the form of an order, once: of two filings at the same time
 * one wins and the other is refused as already filed, and the first
 * stays. The briefing chat adds its answers later. */
export async function writeSocialForm(r: OnceRecords, client: string,
  order: string, i: SocialFormInput): Promise<FormCheck> {
  const c = checkSocialForm(i);
  if (!c.ok) return c;
  const said = await r.get<SocialForm["answers"]>(SAID, `${client}/${order}`);
  Object.assign(c.form.answers, { ...said, ...c.form.answers });
  const won = await fileOnce(r, `${client}/${order}`, c.form);
  return won ? c : bad("already-filed", "this order's form is already "
    + "filed");
}

/** The chat's own filing: the latest of what the client said stands,
 * and the answers of the briefing stay. */
export async function fileSocialAnswers(r: OnceRecords, client: string,
  order: string, i: SocialFormInput): Promise<FormCheck> {
  const c = checkSocialForm(i);
  if (!c.ok) return c;
  const key = `${client}/${order}`;
  const held = (await readSocialForm(r, client, order))?.answers
    ?? await r.get<SocialForm["answers"]>(SAID, key);
  await r.put(FORM_COLLECTION, key, { ...c.form,
    answers: { ...held, ...c.form.answers } });
  return c;
}

/** The briefing's answers, kept here until the form is filed. */
const SAID = "social-answers";

/** The answers of the briefing chat, as the chat's port reads and
 * writes them on the form record (the shape of the chat's own
 * `MarketingSocialPort`). */
export type SocialChatPort = {
  read(client: string, order: string):
    Promise<SocialForm["answers"] | undefined>;
  write(client: string, order: string, a: SocialForm["answers"]):
    Promise<{ ok: true } | { ok: false; message: string }>;
};

/** The chat's port over the form record: it reads the answers and puts
 * its own back; it never files a form, and it never touches the
 * platforms, the goal or the package. */
export function socialChatPort(r: ServiceRecords): SocialChatPort {
  return {
    read: async (c, o) => (await readSocialForm(r, c, o))?.answers
      ?? await r.get<SocialForm["answers"]>(SAID, `${c}/${o}`),
    write: async (c, o, answers) => {
      const f = await readSocialForm(r, c, o);
      if (!f) {
        await r.put(SAID, `${c}/${o}`, answers);
        return { ok: true };
      }
      // the chat does not ask for them, so it never drops them
      const { languages, dialect } = f.answers;
      await r.put(FORM_COLLECTION, `${c}/${o}`, { ...f, answers: {
        ...(languages ? { languages } : {}),
        ...(dialect ? { dialect } : {}), ...answers } });
      return { ok: true };
    },
  };
}

/** The records the form is filed in, as the host reads them: the
 * database on the production host, else the service folder; none when
 * neither is there. */
export function socialFormRecords(
  h: Pick<ProdHost, "db" | "time"> | undefined,
  env: Record<string, string | undefined> = process.env):
  OnceRecords | undefined {
  if (h) return pgRecords(h.db, h.time.iso);
  const f = env["MARKETING_SERVICE_FOLDER"] ?? env["MARKETING_RUN_FOLDER"];
  return f ? fileRecords(path.join(f, "service")) : undefined;
}
