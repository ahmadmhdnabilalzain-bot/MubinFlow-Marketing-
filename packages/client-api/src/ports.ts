// What the handlers need from the application, said as plain shapes.
// The web app wires each to the loader the pages already use
// (server/data/mine-*): the handlers hold no logic of their own about
// where a record lives, so a page and the API cannot read differently.
import type { PushBody } from "./schemas";

export type ApiSeat = {
  session: string;
  signer: { userId: string; name: string; role: string };
  client: string | null; reader: "client" | "operator";
};

export type Res<T> =
  | { ok: true; value: T }
  | { ok: false; code: string; message: string };

type Rd<T> = Promise<Res<T>>;

export type OrderRow = { id: string; tier: string; state: string;
  period: { start: string; end: string };
  /** What the app knows: payments on, the checkout's own answer, and
   * how the order ended, from the service's records. */
  paymentsOn?: boolean; payable?: boolean | undefined;
  ended?: "delivered" | "closed" | undefined };
export type JobRow = { number: string; order?: string | undefined;
  title: string; openedAt: string };
export type HistoryRow = { at: string; kind: string };

export type ThreadRow = { id: string; at: string;
  kind: "intake" | "adjust" | "delivery" | "reminder" | "site-live"
  | "site-waiting" | "piece" | "notice"; from: "agent" | "you" | "system";
  text: { en: string; ar: string }; job: string | null; unread: boolean;
  link: string | null;
  download: { job: string; version: number; name: string; bytes: number;
    sha256: string; url: string } | null };

export type ClientApiPorts = {
  account(seat: ApiSeat, client: string): Rd<{ business: string;
    email: string; mobile?: string | undefined } | null>;
  setup(seat: ApiSeat, client: string): Rd<{
    steps: Record<string, boolean>;
    connections: { platform: string; state: string; label: string;
      lapsesOn?: string | undefined }[];
    links: { platform: string; url: string }[] }>;
  asks(seat: ApiSeat, client: string): Rd<unknown[]>;
  questions(seat: ApiSeat, client: string): Rd<{ version: number;
    unanswered: number; groups: { group: string; questions: {
      field: string; ask: string; why: string; answer: string;
      waits: string[] }[] }[] } | null>;
  saveAnswers(seat: ApiSeat, client: string,
    answers: Record<string, string>): Rd<true>;
  figures(seat: ApiSeat, client: string, span: 30 | 90): Rd<{
    today: string; span: 30 | 90;
    targets: { key: string; platform: string; measure: string;
      unit: string; standing: string; actual: number | null;
      pathLow: number | null; pathHigh: number | null; reason: string;
      since?: string | undefined;
      series: { day: string; low: number | null; high: number | null;
        actual: number | null }[] }[];
    posts: { post: string; title: string; platform: string;
      kind: string; postedAt: string }[];
    alarms: { kind: string; subject: string; raisedAt: string;
      words: string; open: boolean }[];
    note?: { week: string; findings: { label: string; says: string;
      direction: string }[] } | undefined }>;
  orders(seat: ApiSeat, client: string): Rd<OrderRow[]>;
  jobs(seat: ApiSeat, client: string): Rd<JobRow[]>;
  history(seat: ApiSeat, client: string, job: string): Rd<HistoryRow[]>;
  chat(seat: ApiSeat, client: string, service?: string):
  Promise<{ status: string;
    ready: boolean; notice: string | null;
    turns: { from: string; text: string }[] } | null>;
  /** Sends one word of the chat: a reply, or the confirming word. */
  say(seat: ApiSeat, client: string,
    kind: "reply" | "confirm" | "approve", text: string,
    service?: string, shown?: string):
    Promise<{ ok: boolean; code?: string | undefined;
    message?: string | undefined }>;
  /** The one thread: every entry in time order, where a reply may
   * go, and the chat's own state. */
  thread(seat: ApiSeat, client: string, service?: string): Rd<{
    entries: ThreadRow[]; unread: number;
<<<<<<< HEAD
    reply: { chat: "intake" | "adjust" | "readback" | "order";
||||||| merged common ancestors
    reply: { chat: "intake" | "adjust" | "readback";
=======
    reply: { chat: "intake" | "adjust";
>>>>>>> origin/claude/w-fourth-join
      job: string | null } | null;
    intake: { status: string; ready: boolean;
      notice: string | null } | null }>;
  /** A reply to a chat that takes one now. */
  reply(seat: ApiSeat, client: string, to: {
<<<<<<< HEAD
    chat: "intake" | "adjust" | "readback" | "order";
||||||| merged common ancestors
    chat: "intake" | "adjust" | "readback";
=======
    chat: "intake" | "adjust";
>>>>>>> origin/claude/w-fourth-join
    job?: string | undefined }, text: string,
    service?: string): Rd<true>;
  /** The client opened the thread: its notices are read. */
  markThreadRead(seat: ApiSeat, client: string):
  Rd<{ marked: number }>;
  notes(seat: ApiSeat, client: string): Rd<{ where: string;
    notes: string }>;
  /** Keeps a device for this client; the client comes from the seat. */
  pushSave(seat: ApiSeat, client: string, sub: PushBody):
  Rd<{ id: string }>;
  /** Removes one of this client's devices; "not-found" if not theirs. */
  pushRemove(seat: ApiSeat, client: string, id: string): Rd<true>;
  /** The public key a browser subscribes with; null when push is off. */
  pushKey(): Promise<string | null>;
  inbox(seat: ApiSeat, client: string): Rd<{ unread: number;
    items: { id: string; kind: string; title: string; body: string;
      url: string; at: string; read: boolean }[] }>;
  markRead(seat: ApiSeat, client: string): Rd<true>;
  /** The concept previews of an order and the client's pick. */
  concepts(seat: ApiSeat, client: string, order: string):
  Rd<ConceptsRead>;
  /** Files the client's own pick; refused for anyone else. */
  pickConcept(seat: ApiSeat, client: string, order: string,
    pick: { concept: string; comments: string; print?: string }):
  Rd<true>;
  /** Asks for one more set of five (once for an order). */
  moreConcepts(seat: ApiSeat, client: string, order: string,
    why: string): Rd<true>;
  /** Files a support entry for this client; routed by its topic. */
  fileSupport(seat: ApiSeat, client: string, entry: { topic: string;
    email: string; order?: string | undefined; message: string;
    lang: "en" | "ar" }): Rd<{ ref: string }>;
  /** The concept chat so far (LEDGER 4rq). */
  conceptChat(seat: ApiSeat, client: string, order: string): Rd<{
    turns: { from: string; text: string }[];
    pending: { concept: string; change: string } | null }>;
  /** Says one thing to the account manager about the concepts. */
  sayConcepts(seat: ApiSeat, client: string, order: string,
    text: string): Rd<{ say: string; adjustment?: number | undefined }>;
  /** The brief as the chat holds it, in plain words. */
  brief(seat: ApiSeat, client: string, service?: string):
  Rd<BriefRead>;
};

export type ConceptsRead = { order: string; job: string | null;
  more: "available" | "asked" | "used" | "unavailable";
  /** The previews seen; none while the order is unpaid or a new set
   * is awaited. */
  concepts: { id: string; headline: { en: string; ar: string };
    image: string }[];
  pick: { concept: string; comments: string; at: string;
    by: string; changeUntil: string; secondsLeft: number } | null };
export type BriefRead = { state: "none" | "drafting" | "ready"
  | "approved"; make: string[]; pages: string[]; languages: string[];
  vision: string; approvedAt: string | null };
