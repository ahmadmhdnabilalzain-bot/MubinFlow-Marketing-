// What the client API says, once. Every screen of the web app and of
// the later mobile app reads these shapes; the OpenAPI file is made
// from them. No price, cost or payment field is named here (LEDGER
// 4qq, 4qp): a test walks every response for one.
import { z } from "zod";

export const ApiError = z.strictObject({
  error: z.strictObject({ code: z.string(), message: z.string() }),
});
export type ApiError = z.infer<typeof ApiError>;

const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const Stamp = z.string();

export const Me = z.strictObject({
  client: z.string(), name: z.string(), role: z.string(),
  business: z.string(), email: z.string(),
  /** A profile field only: never a way to sign in (LEDGER 4qw). */
  phone: z.string().nullable(),
});
export type Me = z.infer<typeof Me>;

export const Home = z.strictObject({
  firstName: z.string(), waiting: z.number().int(),
  openQuestions: z.number().int(),
  setup: z.strictObject({ done: z.number().int(),
    of: z.number().int() }),
  targets: z.array(z.strictObject({ key: z.string(),
    measure: z.string(), standing: z.string() })),
});
export type Home = z.infer<typeof Home>;

export const OrderStage = z.enum(["received", "in-progress", "delivered",
  "closed"]);
export const OrderState = z.enum(["awaiting-payment", "payment-failed",
  "paid"]);
export const Order = z.strictObject({
  id: z.string(), tier: z.string(),
  period: z.strictObject({ start: Day, end: Day }),
  state: OrderState, stage: OrderStage, job: z.string().nullable(),
});
export type Order = z.infer<typeof Order>;
export const Orders = z.strictObject({ orders: z.array(Order) });
export type Orders = z.infer<typeof Orders>;

export const TimelineEntry = z.strictObject({ at: Stamp,
  kind: z.string(), label: z.string() });
export const OrderDetail = Order.extend({
  title: z.string().nullable(), openedAt: Stamp.nullable(),
  timeline: z.array(TimelineEntry),
});
export type OrderDetail = z.infer<typeof OrderDetail>;

export const Question = z.strictObject({ field: z.string(),
  ask: z.string(), why: z.string(), answer: z.string(),
  waits: z.array(z.string()) });
export const Questions = z.strictObject({
  brief: z.strictObject({ version: z.number().int(),
    unanswered: z.number().int(),
    groups: z.array(z.strictObject({ group: z.string(),
      questions: z.array(Question) })) }).nullable(),
});
export type Questions = z.infer<typeof Questions>;
export const AnswerBody = z.strictObject({
  answers: z.record(z.string().regex(/^[a-zA-Z0-9_.-]{1,120}$/),
    z.string().max(400)),
});

const Standing = z.enum(["ahead", "on-the-path", "behind", "not-read"]);
const Series = z.nullable(z.number());
export const Reports = z.strictObject({
  today: Day, span: z.union([z.literal(30), z.literal(90)]),
  targets: z.array(z.strictObject({ key: z.string(),
    platform: z.string(), measure: z.string(), unit: z.string(),
    standing: Standing, actual: Series, pathLow: Series,
    pathHigh: Series, reason: z.string(),
    series: z.array(z.strictObject({ day: Day, low: Series,
      high: Series, actual: Series })) })),
  posts: z.array(z.strictObject({ post: z.string(), title: z.string(),
    platform: z.string(), kind: z.string(), postedAt: Stamp })),
  alarms: z.array(z.strictObject({ kind: z.string(),
    subject: z.string(), raisedAt: Stamp, words: z.string(),
    open: z.boolean() })),
  learning: z.nullable(z.strictObject({ week: z.string(),
    findings: z.array(z.strictObject({ label: z.string(),
      says: z.string(), direction: z.enum(["better", "worse"]) })) })),
});
export type Reports = z.infer<typeof Reports>;

export const Accounts = z.strictObject({
  accounts: z.array(z.strictObject({ platform: z.string(),
    state: z.string(), label: z.string(),
    lapsesOn: z.string().nullable() })),
  links: z.array(z.strictObject({ platform: z.string(),
    url: z.string() })),
});
export type Accounts = z.infer<typeof Accounts>;

const Both = z.strictObject({ en: z.string(), ar: z.string() });
export const ThreadEntry = z.strictObject({
  id: z.string(), at: Stamp,
  kind: z.enum(["intake", "adjust", "delivery", "reminder", "site-live",
    "site-waiting"]),
  /** Who speaks: the agent, the client, or a notice of the system. */
  from: z.enum(["agent", "you", "system"]),
  /** Both languages; a chat turn holds the same words in each. */
  text: Both, job: z.string().nullable(),
  /** A notice or message not opened, or an agent turn that waits for
   * the client's answer. */
  unread: z.boolean(),
  download: z.nullable(z.strictObject({ job: z.string(),
    version: z.number().int(), name: z.string(),
    bytes: z.number().int(), sha256: z.string(), url: z.string() })),
});
export type ThreadEntry = z.infer<typeof ThreadEntry>;
export const ReplyTo = z.strictObject({
  chat: z.enum(["intake", "adjust"]), job: z.string().nullable() });
export const Messages = z.strictObject({
  /** The one thread, oldest first. */
  entries: z.array(ThreadEntry), unread: z.number().int(),
  /** Where a reply may go now; null when no chat takes one. */
  reply: z.nullable(ReplyTo),
  /** Null until the client's chat is opened. */
  chat: z.nullable(z.strictObject({ status: z.string(),
    ready: z.boolean(), notice: z.string().nullable(),
    turns: z.array(z.strictObject({ from: z.string(),
      text: z.string() })) })),
});
export type Messages = z.infer<typeof Messages>;
export const MessageBody = z.strictObject({
  text: z.string().trim().min(1).max(4000) });
/** A reply: `chat` and `job` name the chat; when absent, the chat
 * that takes a reply now. */
export const ReplyBody = MessageBody.extend({
  chat: z.enum(["intake", "adjust"]).optional(),
  job: z.string().max(40).optional() });
export const Marked = z.strictObject({ ok: z.literal(true),
  marked: z.number().int() });
/** `devCode` only where sign-in is scripted (never in production). */
export const CodeSent = z.strictObject({ ok: z.literal(true),
  devCode: z.string().optional() });
export const Done = z.strictObject({ ok: z.literal(true) });

export const Notes = z.strictObject({ where: z.string(),
  notes: z.string() });
export type Notes = z.infer<typeof Notes>;

export const CodeBody = z.strictObject({ email: z.string().max(320) });
export const TokenBody = z.strictObject({ email: z.string().max(320),
  code: z.string().regex(/^\d{6,8}$/),
  device: z.string().trim().min(1).max(60).optional() });
export const RefreshBody = z.strictObject({
  refreshToken: z.string().min(10).max(200) });
export const Tokens = z.strictObject({ tokenType: z.literal("Bearer"),
  accessToken: z.string(), expiresIn: z.number().int(),
  refreshToken: z.string(), refreshExpiresIn: z.number().int(),
  device: z.string() });
export type Tokens = z.infer<typeof Tokens>;
export const Devices = z.strictObject({ devices: z.array(
  z.strictObject({ id: z.string(), name: z.string(),
    createdAt: Stamp, lastUsedAt: Stamp, current: z.boolean() })) });
export type Devices = z.infer<typeof Devices>;
