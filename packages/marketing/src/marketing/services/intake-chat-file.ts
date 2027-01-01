// One file a client hands over in the chat: kept, then read and looked
// at. A seat that is silent leaves it waiting: it is never "could not be
// read" for that, and it is read again when the chat is next taken up.
import { MARKETING_INTAKE_FIELDS,
  marketingClientLine, type MarketingIntakeChatState,
  type MarketingIntakeUpload,
} from "@payroll/contract";
import { marketingNoTry } from "./chat-silence";
import { marketingPackNotes, marketingWordParts } from "./chat-words";
import { marketingChatClean } from "./intake-chat-fields";
import { marketingScrubbed } from "./intake-scrub";
import { marketingOk, marketingRefuse } from "../ports";
import type { MarketingIntakeChatDeps } from "./intake-chat-types";

type State = MarketingIntakeChatState;
type Field = MarketingIntakeUpload["field"];

/** A film is far larger than a logo (4wj): it is kept as one. */
const FILM = /^(mp4|mov|m4v|webm)$/;
const PICTURE = /^(png|jpe?g|webp)$/;

const extOf = (name: string) =>
  (/\.([a-z0-9]{1,8})$/i.exec(name)?.[1] ?? "").toLowerCase();

/** What the agent is told of a file with no reading. */
export const marketingUnreadNote = (u: MarketingIntakeUpload) =>
  u.waiting ? "it is kept; it is not looked at yet"
    : FILM.test(extOf(u.name))
      ? "a film; you see none of its frames: ask for screenshots"
      : "it could not be read";

/** The seats' reading of one file; `fault` where one gave no answer. */
async function seen(d: MarketingIntakeChatDeps, st: State, name: string,
  bytes: Uint8Array) {
  const extension = extOf(name);
  const none = (e: unknown) => {
    if (marketingNoTry(e)) throw e;
    return null;
  };
  try {
    const r = d.reader ? await d.reader({ client: st.client, bytes,
      extension, purpose: "other" }).catch(none) : null;
    const look = d.looker && PICTURE.test(extension)
      ? await d.looker({ client: st.client, service: st.service, bytes,
        extension, name, needs: st.needs ?? [] }).catch(none) : null;
    return { r, look };
  } catch (fault) {
    return { fault };
  }
}

const secret = (got: Awaited<ReturnType<typeof seen>>) =>
  "r" in got && got.r?.ok === true && marketingScrubbed(got.r.text).seen;

/** The summary of a file not kept for what it holds. */
const SECRET = "holds a password or secret, so it was not kept";
/** The language of what the client last typed: our lines to them. */
export const marketingChatTongue = (st: State): "en" | "ar" =>
  /\p{Script=Arabic}/u.test([...st.turns].reverse().find((t) =>
    t.from === "client" && !t.text.startsWith("["))?.text ?? "")
    ? "ar" : "en";

/** What the client reads of such a file. */
const secretSaid = (name: string, st: State) => marketingClientLine(
  "app-client-chat.file-secret", { name })[marketingChatTongue(st)];

/** The record of a file as read; the whole document becomes a fact sheet
 * in the profile (4zq); a rival's logo is not a fact about the client. */
async function recorded(d: MarketingIntakeChatDeps, st: State,
  u: { name: string; ref: string; at: string; field: Field },
  bytes: Uint8Array, got: { r?: Awaited<ReturnType<NonNullable<
  MarketingIntakeChatDeps["reader"]>>> | null | undefined;
  look?: MarketingIntakeUpload["look"] | null | undefined }) {
  const { r, look } = got;
  if (!u.field) {
    await d.profile?.file?.(st.client, { name: u.name, bytes, ref: u.ref,
      text: r?.ok ? r.text : "", order: st.order, service: st.service,
      product: st.product });
  }
  const colours = d.colours
    ? await d.colours(bytes, extOf(u.name)) : undefined;
  const saw = look ? `${look.shows}${look.own ? "" : "; NOT the client's"}${
    look.sharp ? "" : "; NOT sharp or large enough"}${look.privateData
    ? "; SHOWS PRIVATE DATA" : ""}` : "";
  return { name: u.name, ref: u.ref, at: u.at,
    read: r?.ok === true || (look ?? null) !== null,
    summary: r?.ok ? summaryOf(r.text) : summaryOf(saw),
    ...(u.field ? { field: u.field } : {}),
    ...(look ? { look } : {}),
    ...(colours ? { colours } : {}) } satisfies
    MarketingIntakeUpload;
}

/** How long one file may take to read. */
export const MARKETING_READ_LIMIT_MS = 120_000;

/** Stores one new file; it is listed before anything reads it. */
export async function marketingStoreFile(d: MarketingIntakeChatDeps,
  f: { name: string; bytes: Uint8Array }, at: string, st: State,
  field?: Field) {
  const name = marketingChatClean(f.name) || "file";
  const ext = extOf(name);
  const put = await d.ports.files.put(st.client, {
    purpose: FILM.test(ext) ? "media" : "other", bytes: f.bytes,
    ...(ext ? { extension: ext } : {}) });
  if (!put.ok) return marketingRefuse("upload-refused", put.message);
  const upload: MarketingIntakeUpload = { name, ref: put.ref, at,
    read: false, summary: "", reading: at,
    ...(field ? { field } : {}) };
  return marketingOk({ upload });
}

/** The reading of a stored file, within its time: one that runs past it
 * is filed as not read. `secret`: the file is dropped for what it holds. */
export async function marketingReadFile(d: MarketingIntakeChatDeps,
  st: State, u: MarketingIntakeUpload, bytes: Uint8Array) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<{ r: null; look: null }>((done) => {
    timer = setTimeout(() => done({ r: null, look: null }),
      d.readLimitMs ?? MARKETING_READ_LIMIT_MS);
  });
  const got = await Promise.race([seen(d, st, u.name, bytes), late])
    .finally(() => clearTimeout(timer));
  const { reading: _r, ...kept } = u;
  if (secret(got)) {
    await d.ports.files.remove(st.client, u.ref);
    return { upload: { ...kept, summary: SECRET },
      refused: secretSaid(u.name, st) };
  }
  if ("fault" in got) {
    return { upload: { ...kept, waiting: true as const },
      fault: got.fault };
  }
  const upload = await recorded(d, st, { name: u.name, ref: u.ref,
    at: u.at, field: u.field }, bytes, got);
  const ext = extOf(u.name);
  const asked = d.reader !== undefined
    || d.looker !== undefined && PICTURE.test(ext);
  return { upload, ...(asked && !upload.read && !FILM.test(ext)
    ? { failed: true as const } : {}) };
}

/** The waiting files read again, each noted for the agent; `fault` where
 * a seat is still silent. What was read stays read. */
export async function marketingWaitingRead(d: MarketingIntakeChatDeps,
  st: State, at: string): Promise<{ state: State; fault?: unknown }> {
  let now = st;
  for (const u of st.uploads.filter((x) => x.waiting)) {
    const f = await d.ports.files.read(st.client, u.ref);
    // a file that is not there any more waits for nothing
    const got = f.ok ? await seen(d, now, u.name, f.bytes) : null;
    if (got && "fault" in got) return { state: now, fault: got.fault };
    let next: MarketingIntakeUpload = { name: u.name, ref: u.ref,
      at: u.at, read: false, summary: "" };
    if (f.ok && got && secret(got)) {
      await d.ports.files.remove(st.client, u.ref);
      next = { ...next, summary: SECRET };
    } else if (f.ok && got) {
      next = await recorded(d, now, { ...u, field: u.field }, f.bytes, got);
    }
    const note = `[the file ${u.name} was looked at: ${next.read
      ? next.summary : next.summary || marketingUnreadNote(next)}]`;
    now = { ...now, uploads: now.uploads.map((x) => x === u ? next : x),
      turns: [...now.turns, ...marketingPackNotes([note]).map((text) =>
        ({ from: "client" as const, text, at }))] };
  }
  // a file dropped after its turn is said to the client, once
  const unsaid = now.uploads.filter((u) => u.summary === SECRET)
    .map((u) => secretSaid(u.name, now)).filter((line) =>
      !now.turns.some((t) => t.text.includes(line)));
  return { state: unsaid.length === 0 ? now : { ...now,
    turns: [...now.turns, ...unsaid.map((text) =>
      ({ from: "agent" as const, text, at }))] } };
}

/** The contract's ceiling of an upload's summary. */
const SUMMARY_HELD = 1000;
const IN_FILE = " [the rest is in the file]";

/** The start of a read file, saying so where there is more. The file
 * itself is kept whole. */
function summaryOf(text: string): string {
  const [first = "", ...rest] = marketingWordParts(text,
    SUMMARY_HELD - IN_FILE.length);
  return rest.length === 0 ? first : `${first}${IN_FILE}`;
}

/** A logo on file that was never read for colours (an older record, or
 * no reader then) is read now from the kept file. None found, or the
 * file not read, stands as none: it is asked about, never stuck. */
export async function marketingLogoRead(d: MarketingIntakeChatDeps,
  st: MarketingIntakeChatState, t: {
    floor?: { field: string; file?: string | undefined }[] | undefined;
    brandSource?: unknown }): Promise<MarketingIntakeChatState> {
  if (!MARKETING_INTAKE_FIELDS[st.service].brandSource
    || st.brandSource?.kind === "existing") return st;
  const b = t.brandSource as { logo?: { file?: unknown } } | undefined;
  const named = new Set([b?.logo?.file, st.floor["logoFiles"]?.file,
    t.floor?.find((f) => f.field === "logoFiles")?.file].flat());
  const uploads = await Promise.all(st.uploads.map(async (u) => {
    if (u.colours || !named.has(u.ref) && !named.has(u.name)) return u;
    const kept = await d.ports.files.read(st.client, u.ref);
    const colours = kept.ok
      ? await d.colours?.(kept.bytes, extOf(u.name)) : undefined;
    return { ...u, colours: colours ?? [] };
  }));
  return { ...st, uploads };
}
