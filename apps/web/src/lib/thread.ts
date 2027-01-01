// The client's one message thread (LEDGER 4qt, 4qu, 4qp): the intake
// chat, the messages we queued (delivery, reminders), the notices that
// the site is live or still waiting, and the adjustment chat, merged
// in time order. Pure: the loader reads the records and hands them
// here, so a test can build a thread from plain facts.
import { liveNotice } from "@payroll/marketing-site-deploy";
import { rowsOf, type SentFile } from "./thread-files";

export type Both = { en: string; ar: string };
export type ThreadKind = "intake" | "adjust" | "delivery" | "reminder"
  | "site-live" | "site-waiting" | "piece" | "notice";
export type ThreadEntry = {
  id: string; at: string; kind: ThreadKind;
  /** Who speaks: the agent, the client, or the system's own notice. */
  from: "agent" | "you" | "system";
  text: Both; job: string | null;
  /** Not yet read: a notice not opened, or an agent turn that waits
   * for the client's answer. */
  unread: boolean;
  /** A page to open for this entry (a post waiting to be answered). */
  link: string | null;
  /** The names of the files sent in this entry. */
  files?: string[];
  download: { job: string; version: number; name: string; bytes: number;
    sha256: string; url: string; of: Delivered } | null;
};
type Turn = { from: "agent" | "client"; text: string; at: string;
  /** Our own note of something done: never shown. */
  event?: true | undefined };
/** What a delivery holds: the client's website, or files (posts, a logo
 * kit). Its button names what is downloaded. */
type Delivered = "website" | "files";
export type ThreadInput = {
  intake: { status: string; turns: Turn[];
    uploads?: SentFile[] } | null;
  adjust: { job: string; turns: Turn[]; open: boolean }[];
  messages: { id: string; job?: string | undefined; reason: string;
    text: Both; delivery?: string | undefined; at: string;
    direction: "out" | "in"; read: boolean;
    link?: string | undefined }[];
  deliveries: { job: string; version: number; name: string;
    bytes: number; sha256: string; of: Delivered }[];
  notices: ({ id: string; at: string; read: boolean } & (
    { kind: "live" | "waiting"; job: string; domain: string }
    /** A paid month is about to end: confirm and pay the next one. */
    | { kind: "month-ends"; end: string; service?: string }))[];
};

const same = (t: string): Both => ({ en: t, ar: t });
export const downloadUrl = (job: string, version: number) =>
  `/client/messages/download/${encodeURIComponent(job)}/${version}`;

function noticeEntry(n: ThreadInput["notices"][number]): ThreadEntry {
  const base = { id: `notice:${n.id}`, at: n.at, from: "system" as const,
    unread: !n.read, download: null };
  if (n.kind !== "month-ends") {
    return { ...base, kind: n.kind === "live" ? "site-live"
      : "site-waiting", text: liveNotice(n.kind, n.domain), job: n.job,
      link: null };
  }
  return { ...base, kind: "notice", job: null,
    text: same(`Your month ends on ${n.end}. To go on, confirm and pay `
      + "the next one."),
    link: n.service
      ? `/client/chat?service=${encodeURIComponent(n.service)}`
      : "/client/chat" };
}

/** An agent turn waits for an answer only while its chat takes one. */
/** The record's turns with what was asked while we worked, each just
 * before the answer that was being written (the record holds no copy). */
export function withAsides<T extends { from: string; text: string }>(
  turns: T[], asides: { base: number; text: string }[]): T[] {
  const out = [...turns];
  for (const [n, a] of asides.entries()) {
    const found = turns.findIndex((t, i) => i >= a.base
      && t.from === "agent");
    // the neighbour lends its time and the rest of a turn's shape
    const near = turns[found < 0 ? turns.length - 1 : found];
    if (!near) continue;
    out.splice((found < 0 ? turns.length : found) + n, 0,
      { ...near, from: "client", text: a.text });
  }
  return out;
}

function turnsOf(kind: "intake" | "adjust", job: string | null,
  turns: Turn[], open: boolean, uploads?: SentFile[]): ThreadEntry[] {
  // rows are keyed by the turn, our notes counted: an id never moves
  return rowsOf(turns, uploads).map((r) => ({
    id: `${kind}:${job ?? "intake"}:${r.key}`, at: r.at, kind,
    from: r.from === "agent" ? "agent" as const : "you" as const,
    text: same(r.text), job, download: null, link: null,
    ...(r.files.length ? { files: r.files } : {}),
    unread: open && r.from === "agent" && r.last }));
}

/** What a queued message is, by the reason the flow gave it. */
function kindOf(reason: string): ThreadKind {
  // the order's own chat: what was asked there and what answers it
  if (reason === "order-chat" || reason === "owner-answer"
    || reason.startsWith("support-")) {
    return "intake";
  }
  return reason === "delivery" ? "delivery"
    : reason === "site-live" ? "site-live"
      : reason === "site-waiting" ? "site-waiting"
        : reason === "preview" ? "piece" : reason === "stage" ? "notice"
          : "reminder";
}

/** The sender files a `<id>/sent` copy of each message it hands on:
 * the thread shows the message once, not its copy. */
const mirror = (id: string) => id.endsWith("/sent");

function messageEntry(m: ThreadInput["messages"][number],
  by: Map<string, ThreadInput["deliveries"][number]>): ThreadEntry {
  const d = m.delivery ? by.get(m.delivery) : undefined;
  return { id: `message:${m.id}`, at: m.at,
    kind: kindOf(m.reason),
    from: m.direction === "in" ? "you" : "system", text: m.text,
    job: m.job ?? null, unread: !m.read, link: m.link ?? null,
    download: d ? { job: d.job, version: d.version, name: d.name,
      bytes: d.bytes, sha256: d.sha256, of: d.of,
      url: downloadUrl(d.job, d.version) } : null };
}

/** Every entry in time order (ties keep the order they were read). */
export function buildThread(i: ThreadInput): ThreadEntry[] {
  const by = new Map(i.deliveries.map((d) =>
    [`${d.job}/v${d.version}`, d]));
  const all: ThreadEntry[] = [
    ...(i.intake ? turnsOf("intake", null, i.intake.turns,
      i.intake.status === "open", i.intake.uploads) : []),
    ...i.adjust.flatMap((a) => turnsOf("adjust", a.job, a.turns, a.open)),
    ...i.messages.filter((m) => !mirror(m.id))
      .map((m) => messageEntry(m, by)),
    ...i.notices.map(noticeEntry),
  ];
  return all.map((e, n) => ({ e, n }))
    .sort((a, b) => a.e.at < b.e.at ? -1 : a.e.at > b.e.at ? 1
      : a.n - b.n).map((x) => x.e);
}

export const unreadOf = (e: ThreadEntry[]) =>
  e.filter((x) => x.unread).length;
