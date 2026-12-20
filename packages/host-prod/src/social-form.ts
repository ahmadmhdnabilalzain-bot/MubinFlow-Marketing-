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
import { fileRecords, type ServiceRecords }
  from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";

export const FORM_COLLECTION = "social-form";

export type SocialForm = {
  /** Platforms the client ticked, with their handles. */
  platforms: { platform: string; handle: string }[];
  /** The preset goal the client chose. */
  goal: string;
  /** 1 = four pieces a week, 2 = seven (4uk). */
  package: 1 | 2;
  /** What the open briefing conversation collected. */
  answers: {
    /** The client's own photos and material, by name. */
    material?: string[];
    music?: "none" | "no-lyrics" | "calm" | { other: string };
    voiceover?: { voice: "male" | "female"; language: string;
      /** Whatever dialect the client names, for Arabic. */
      dialect?: string };
    notes?: string };
};

const PER_WEEK = { 1: 4, 2: 7 } as const;

/** The form of an order, or undefined while the front has not filed
 * one. */
export async function readSocialForm(r: ServiceRecords, client: string,
  order: string): Promise<SocialForm | undefined> {
  return r.get<SocialForm>(FORM_COLLECTION, `${client}/${order}`);
}

/** The pieces of a period for a package: its pieces a week times the
 * days over seven, floored, and at least one. */
export const piecesForPackage = (pkg: 1 | 2, days: number) =>
  Math.max(1, Math.floor((PER_WEEK[pkg] * days) / 7));

/** The platforms a client may tick, as the content service posts to
 * them. */
export const SOCIAL_PLATFORMS = ["instagram", "facebook", "tiktok",
  "youtube", "x", "linkedin", "snapchat", "google-business-profile"] as
  const;

/** The preset goals a client picks from (never typed free). */
export const SOCIAL_GOALS = ["awareness", "followers", "enquiries",
  "orders", "footfall", "launch"] as const;

/** What the form's page sends: the ticked platforms with their
 * handles, one goal, one package. */
export type SocialFormInput = {
  platforms: { platform: string; handle: string }[];
  goal: string; package: number };

export type FormCheck =
  | { ok: true; form: SocialForm }
  | { ok: false; code: "no-platform" | "bad-platform" | "missing-handle"
    | "bad-handle" | "bad-goal" | "bad-package" | "already-filed"
    | "not-connected"; field?: string; message: string };

const HANDLE = /^[\p{L}\p{N}._ -]{2,60}$/u;
const bad = (code: Extract<FormCheck, { ok: false }>["code"],
  message: string, field?: string): FormCheck =>
  ({ ok: false, code, message, ...(field ? { field } : {}) });

/** A handle as typed: no leading "@", no spaces at the ends. */
export const cleanHandle = (h: string) => h.trim().replace(/^@+/, "")
  .trim();

/** The checks of a form: at least one known platform, each with a
 * handle (not a link), a preset goal, package 1 or 2. Returns the
 * record to file, which carries no price and no free text. */
export function checkSocialForm(i: SocialFormInput): FormCheck {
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
    platforms.push({ platform: p.platform, handle });
  }
  if (!(SOCIAL_GOALS as readonly string[]).includes(i.goal)) {
    return bad("bad-goal", "choose one of the goals", "goal");
  }
  if (i.package !== 1 && i.package !== 2) {
    return bad("bad-package", "choose a package", "package");
  }
  return { ok: true, form: { platforms, goal: i.goal,
    package: i.package, answers: {} } };
}

/** Files the form of an order, once: a second filing is refused and
 * the first stays. The briefing chat adds its answers later. */
export async function writeSocialForm(r: ServiceRecords, client: string,
  order: string, i: SocialFormInput): Promise<FormCheck> {
  const c = checkSocialForm(i);
  if (!c.ok) return c;
  if (await readSocialForm(r, client, order)) {
    return bad("already-filed", "this order's form is already filed");
  }
  await r.put(FORM_COLLECTION, `${client}/${order}`, c.form);
  return c;
}

/** The records the form is filed in, as the host reads them: the
 * database on the production host, else the service folder; none when
 * neither is there. */
export function socialFormRecords(
  h: Pick<ProdHost, "db" | "time"> | undefined,
  env: Record<string, string | undefined> = process.env):
  ServiceRecords | undefined {
  if (h) return pgRecords(h.db, h.time.iso);
  const f = env["MARKETING_SERVICE_FOLDER"] ?? env["MARKETING_RUN_FOLDER"];
  return f ? fileRecords(path.join(f, "service")) : undefined;
}
