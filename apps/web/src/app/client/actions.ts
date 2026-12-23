"use server";
// Every act of the client's side. Each goes through a service with the
// signed-in person's session, so every rule the services hold holds
// here; the answer comes back as a note in the address, in the
// service's own words.
import { MARKETING_SILENCE_DEFAULT_HOURS }
  from "@payroll/engine/marketing";
import { periodOf } from "../../lib/period";
import { withoutBase } from "../../lib/base-path";
import { safePath } from "../../lib/safe-path";
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { POSTING, SIGNED } from "../../lib/platforms";
import { marketingRequestRevision } from
  "@payroll/marketing/marketing";
import { tooLong } from "@payroll/marketing-client-api/limits";
import { composeNotes, parseNotes } from "../../server/data/mine-notes";
import { saveAnswersOf } from "../../server/data/mine-answers";
import { heldIntake } from "../../server/data/held-intake";
import { helpRaise } from "../../server/data/help";
import { kit } from "../../server/host";
import { requireClientPerson } from "../../server/seat";
import { services } from "../../server/services";

type Said = { ok: boolean; code?: string; message?: string };
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const list = (f: FormData, k: string) => f.getAll(k).map(String);

/** The page to return to, never anywhere outside the application. */
const local = (u: URL) =>
  safePath(withoutBase(u.pathname), "/client") + u.search;

function back(to: string, said: Said): never {
  const u = new URL(to, "http://x");
  u.searchParams.delete("r"); u.searchParams.delete("e");
  u.searchParams.delete("m");
  if (said.ok) u.searchParams.set("r", "ok");
  else {
    u.searchParams.set("e", said.code ?? "other");
    // the service's own reason stays out of the address: the client
    // reads only the plain line of the code
  }
  redirect(local(u));
}

async function seatOf() {
  const seat = await requireClientPerson();
  const s = await services();
  return { seat, s, base: { session: seat.session, client: seat.client } };
}

const TOO_LONG = { ok: false, code: "too-long",
  message: "shorten the words and send them again" };

/** Step 1: the business. */
export async function saveBusiness(f: FormData) {
  const { seat, s, base } = await seatOf();
  const where = text(f, "where");
  const saved = await s.setup.saveBusiness({ ...base,
    names: { en: text(f, "en"), ar: text(f, "ar") },
    sector: text(f, "sector"),
    languages: list(f, "languages"), ...(where ? { where } : {}) });
  // the profile now exists: the client may be opened for the walk
  if (saved.ok) await (await kit()).prod?.openClient(seat.client,
    seat.signer);
  back("/client/setup?step=business", saved);
}

/** Step 2: the website, the notes and the papers. */
export async function saveFiles(f: FormData) {
  const { seat, s, base } = await seatOf();
  const to = "/client/setup?step=files";
  const website = text(f, "website");
  const notes = text(f, "notes");
  if (website || notes) {
    // the notes box holds the client's own words; the business step's
    // line and the answers to questions are kept beside them
    const g = await heldIntake(await kit(), seat.client);
    if (!g.ok) back(to, { ok: false, code: "store-failed" });
    const held = parseNotes(g.record?.notesData ?? "");
    const composed = composeNotes({ ...held, notes });
    if (tooLong(composed, "setupNotes")) back(to, TOO_LONG);
    const d = await s.intake.saveDetails({ ...base,
      ...(website ? { website } : {}),
      ...(notes || held.where || Object.keys(held.answers).length > 0
        ? { notesData: composed } : {}) });
    if (!d.ok) back(to, d);
  }
  const files: { purpose: string; ref: string }[] = [];
  const k = await kit();
  for (const purpose of ["licence", "profile", "logo"]) {
    const up = f.get(purpose);
    if (!(up instanceof File) || up.size === 0) continue;
    const ext = up.name.split(".").pop()?.toLowerCase() ?? "";
    const put = await k.ports.files.put(seat.client, { purpose:
      purpose as "licence", bytes: new Uint8Array(await up.arrayBuffer()),
      extension: ext });
    if (!put.ok) back(to, put);
    files.push({ purpose, ref: put.ref });
  }
  if (files.length === 0) back(to, { ok: true });
  const a = await s.intake.attach({ ...base, files });
  back(to, a);
}

/** The answers to the questions for the client, kept in the intake. */
export async function saveAnswers(f: FormData) {
  const { seat } = await seatOf();
  const changes: Record<string, string> = {};
  for (const [k, v] of f.entries()) {
    if (k.startsWith("q:") && typeof v === "string") changes[k.slice(2)] = v;
  }
  back("/client/questions",
    await saveAnswersOf(seat, seat.client, changes));
}

/** Step 3: the platforms ticked, each with the account's address. */
export async function savePlatforms(f: FormData) {
  const { s, base } = await seatOf();
  const platforms = list(f, "platform").filter((p) => text(f, `url-${p}`))
    .map((platform) => ({ platform, url: text(f, `url-${platform}`) }));
  back("/client/setup?step=platforms",
    await s.setup.savePlatforms({ ...base, platforms }));
}

/** Step 4: the kinds of content, or the experts decide. */
export async function saveContent(f: FormData) {
  const { s, base } = await seatOf();
  const kinds = list(f, "kind");
  const choice = text(f, "mode") === "experts" || kinds.length === 0
    ? { mode: "experts" as const } : { mode: "boxes" as const, kinds };
  back("/client/setup?step=content",
    await s.setup.saveContentChoice({ ...base, choice }));
}

const money = (v: string) => /^\d+$/.test(v) ? `${v}.00`
  : /^\d+\.\d$/.test(v) ? `${v}0` : v;

/** Step 5: the two sums for the plan's period; each may be left empty. */
export async function saveBudgets(f: FormData) {
  const { s, base } = await seatOf();
  const c = money(text(f, "content")), b = money(text(f, "boost"));
  const to = "/client/setup?step=budgets";
  const period = periodOf(f);
  if (!period) back(to, { ok: false, code: "bad-days" });
  back(to, await s.setup.saveBudgets({ ...base,
    ...period,
    ...(c ? { contentCreating: c } : {}),
    ...(b ? { boostingAndOthers: b } : {}) }));
}

/** Step 6: who answers comments, and when silence counts. */
export async function savePeople(f: FormData) {
  const { s, base } = await seatOf();
  const to = "/client/setup?step=people";
  const replies = text(f, "replies");
  if (replies === "client" || replies === "agents") {
    const r = await s.switches.setReplies({ ...base, replies });
    if (!r.ok) back(to, r);
  }
  const raw = text(f, "silence");
  const hours = raw === "never" ? null : Math.max(
    Number(raw) || 0, MARKETING_SILENCE_DEFAULT_HOURS);
  back(to, await s.setup.saveSilence({ ...base, hours }));
}

/** The five choices and the Arabic box, ticked on the set-up screen
 * (`LEDGER.md` 4br). A choice not ticked stays as it was. */
export async function saveChoices(f: FormData) {
  const { s, base } = await seatOf();
  const pick = (k: string) => text(f, k) || undefined;
  const c = { offers: pick("offers"), leads: pick("leads"),
    focus: pick("focus"), messages: pick("messages"),
    comments: pick("comments") };
  const set = Object.fromEntries(Object.entries(c)
    .filter(([, v]) => v !== undefined));
  back("/client/setup", await s.setup.saveChoices({ ...base, ...set,
    considerArabic: text(f, "considerArabic") === "yes" }));
}

/** Approves or releases a document as shown (a tier for the
 * recommendation). */
export async function decideDocument(f: FormData) {
  const { s, base } = await seatOf();
  const releasing = text(f, "move") === "release";
  const tier = text(f, "tier");
  const input = { ...base, artifact: text(f, "artifact"),
    version: Number(text(f, "version")),
    ...(text(f, "period") ? { period: text(f, "period") } : {}),
    ...(tier ? { tier } : {}) };
  back("/client/waiting", await (releasing ? s.queue.releaseDocument(input)
    : s.queue.approveDocument(input)));
}

/** Says no to a piece or a document, with a comment its maker puts
 * right; the piece goes back as changes-requested. */
export async function sayNo(f: FormData) {
  const { s, base } = await seatOf();
  const words = text(f, "comment");
  const to = text(f, "to") || "/client/waiting";
  if (!words) back(to, { ok: false, code: "bad-input",
    message: "say what to put right" });
  if (tooLong(words, "change")) back(to, TOO_LONG);
  const about = text(f, "type") === "piece"
    ? { type: "piece", action: text(f, "action") }
    : { type: "document", artifact: text(f, "artifact"),
      version: Number(text(f, "version")),
      ...(text(f, "period") ? { period: text(f, "period") } : {}) };
  back(to, await s.changes.ask({ ...base, id: randomUUID(), about,
    wordsData: words }));
}

const QUICK_WORDS: Record<string, string> = {
  femaleVoice: "Please use a female voice.",
  maleVoice: "Please use a male voice.", music: "Change the music.",
  colour: "Change a colour.", words: "Change a word.",
  cut: "Change a cut." };

/** Asks for a change to a piece: a minor change, or a full rework. The
 * rules count them; one past the allowance says a new order is
 * needed, and an unclear free text goes back with the two choices. */
export async function askRevision(f: FormData) {
  const { seat, base } = await seatOf();
  const to = text(f, "to") || "/client/waiting";
  const kind = text(f, "kind");
  const quick = QUICK_WORDS[text(f, "quick")] ?? "";
  const words = [quick, text(f, "comment")].filter(Boolean).join(" ");
  if (!words) back(to, { ok: false, code: "bad-input",
    message: "say what to change" });
  if (tooLong(words, "change")) back(to, TOO_LONG);
  const k = await kit();
  const r = await marketingRequestRevision({ store: k.ports.store,
    changes: (await services()).changes }, { client: seat.client,
    period: text(f, "period"),
    piece: text(f, "post"), action: text(f, "action"), id: randomUUID(),
    session: base.session, words,
    ...(kind === "minor" || kind === "full" ? { chosen: kind } : {}) });
  back(to, r.ok ? { ok: true } : { ok: false, code: r.code,
    message: r.message });
}

/** Releases one piece exactly as it was shown (by its hash). */
export async function approvePiece(f: FormData) {
  const { s, base } = await seatOf();
  back(text(f, "to") || "/client/waiting", await s.queue.release({
    ...base, shown: [{ action: text(f, "action"),
      hash: text(f, "hash") }] }));
}

/** No to a held message: it is not sent. */
export async function declineSend(f: FormData) {
  const { s, base } = await seatOf();
  back(text(f, "to") || "/client/waiting", await s.queue.decline({
    ...base, action: text(f, "action") }));
}

/** How the connector's not-paused refusal opens (its NOT_PAUSED). */
const NOT_PAUSED_STARTS = "We could not stop your Google Ads campaigns";

/** Ends a platform's link: the connector forgets the credential. */
export async function disconnectPlatform(f: FormData) {
  const { seat } = await seatOf();
  const platform = text(f, "platform");
  const to = "/client/setup?step=platforms";
  // the reading-only advertising link is ended from its own page
  if (![...POSTING as readonly string[], ...SIGNED, "tiktok-ads"]
    .includes(platform)) {
    back(to, { ok: false, code: "bad-input", message: "no such platform" });
  }
  const r = await (await kit()).connect.unlink({ client: seat.client,
    platform });
  // a campaign that would not pause keeps the link: say what to press.
  // Any other failure says only that nothing was disconnected.
  if (!r.ok && platform === "google-ads") {
    const running = r.message.startsWith(NOT_PAUSED_STARTS);
    redirect(`/client/connect/google-ads?e=${running ? "pause"
      : "unlink"}`);
  }
  back(to, r.ok ? { ok: true } : r);
}

/** The help widget (LEDGER 4np): "I'm stuck" or "Raise a complaint"
 * opens a ticket on the job and sends the client back to the page they
 * were on, with a note that it was sent. */
export async function sendHelp(f: FormData) {
  const seat = await requireClientPerson();
  const page = text(f, "page").split(/[?#]/)[0] ?? "/client";
  const r = await helpRaise(seat, seat.client, f);
  const to = page.startsWith("/client") ? page : "/client";
  const u = new URL(to, "http://x");
  u.searchParams.set("help", r.ok ? (r.value.offers ? "assisted" : "sent")
    : r.code === "card-number-refused" ? "card" : "failed");
  redirect(local(u));
}
