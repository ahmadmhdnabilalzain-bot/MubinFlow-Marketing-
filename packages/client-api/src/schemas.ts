// What the client API says, once. Every screen of the web app and of
// the later mobile app reads these shapes; the OpenAPI file is made
// from them. No price, cost or payment field is named here (LEDGER
// 4qq, 4qp): a test walks every response for one.
import { WORDS_MAX } from "./limits";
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
    measure: z.string(), standing: z.string(),
    actual: z.number().nullable().optional(),
    pathLow: z.number().nullable().optional(),
    pathHigh: z.number().nullable().optional(),
    since: z.string().optional() })),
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
    pathHigh: Series, reason: z.string(), since: z.string().optional(),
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
    "site-waiting", "piece", "notice"]),
  /** Who speaks: the agent, the client, or a notice of the system. */
  from: z.enum(["agent", "you", "system"]),
  /** Both languages; a chat turn holds the same words in each. */
  text: Both, job: z.string().nullable(),
  /** A notice or message not opened, or an agent turn that waits for
   * the client's answer. */
  unread: z.boolean(),
  /** A page to open for this entry, such as a post waiting for you. */
  link: z.string().nullable(),
  download: z.nullable(z.strictObject({ job: z.string(),
    version: z.number().int(), name: z.string(),
    bytes: z.number().int(), sha256: z.string(),
    /** Fetch it with the same bearer token (or the web cookie); only
     * the client the zip was delivered to is given it. */
    url: z.string() })),
});
export type ThreadEntry = z.infer<typeof ThreadEntry>;
export const ReplyTo = z.strictObject({
<<<<<<< HEAD
  chat: z.enum(["intake", "adjust", "readback", "order"]),
  job: z.string().nullable(), jobs: z.array(z.string()).optional() });
||||||| merged common ancestors
  chat: z.enum(["intake", "adjust", "readback"]), job: z.string().nullable() });
=======
  chat: z.enum(["intake", "adjust"]), job: z.string().nullable() });
>>>>>>> origin/claude/w-fourth-join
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
/** A chat takes words of any length; long ones are kept in parts. */
export const MessageBody = z.strictObject({
<<<<<<< HEAD
  text: z.string().trim().min(1).max(WORDS_MAX.chat) });
/** `shown`: the brief's `list`; left out, the list is asked again. */
export const ApproveBody = z.strictObject({
  shown: z.string().max(64).optional() });
export const ConfirmBody = MessageBody.extend(ApproveBody.shape);
||||||| merged common ancestors
  text: z.string().trim().min(1).max(CLIENT_WORDS_MAX) });
=======
  text: z.string().trim().min(1) });
>>>>>>> origin/claude/w-fourth-join
/** A reply: `chat` and `job` name the chat; when absent, the chat
 * that takes a reply now. */
export const ReplyBody = MessageBody.extend({
<<<<<<< HEAD
  chat: z.enum(["intake", "adjust", "readback", "order"]).optional(),
||||||| merged common ancestors
  chat: z.enum(["intake", "adjust", "readback"]).optional(),
=======
  chat: z.enum(["intake", "adjust"]).optional(),
>>>>>>> origin/claude/w-fourth-join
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

/** A push service is reached by a public name: never a bare address,
 * a name of this machine or of a private network. The server sends to
 * this address itself. */
function publicAddress(u: string): boolean {
  try {
    const { hostname, username, password } = new URL(u);
    const h = hostname.replace(/\.$/, "");
    return !username && !password && h.includes(".")
      && !h.startsWith("[") && !/^[\d.]+$/.test(h)
      && !/\.(local|localhost|internal|lan|home|arpa)\.?$/i.test(h);
  } catch { return false; }
}

/** A device that said yes to being told things: a browser's web push
 * subscription, or a phone's token kept for the mobile app. */
export const PushBody = z.strictObject({
  kind: z.enum(["web", "mobile"]),
  lang: z.enum(["en", "ar"]).default("en"),
  /** web: the browser's subscription. */
  endpoint: z.string().startsWith("https://").max(1000)
    .refine(publicAddress, "not a public address").optional(),
  keys: z.strictObject({ p256dh: z.string().min(10).max(200),
    auth: z.string().min(10).max(100) }).optional(),
  /** mobile: the phone's token. */
  platform: z.enum(["ios", "android"]).optional(),
  token: z.string().min(10).max(4096).optional(),
}).superRefine((b, ctx) => {
  const ok = b.kind === "web"
    ? b.endpoint && b.keys && !b.token && !b.platform
    : b.token && b.platform && !b.endpoint && !b.keys;
  if (!ok) ctx.addIssue({ code: "custom",
    message: `a ${b.kind} device needs its own fields, and no others` });
});
export type PushBody = z.infer<typeof PushBody>;
export const PushSaved = z.strictObject({ ok: z.literal(true),
  id: z.string() });
/** The public key a browser subscribes with. */
export const PushKey = z.strictObject({ key: z.string() });
export const Notifications = z.strictObject({ unread: z.number().int(),
  items: z.array(z.strictObject({ id: z.string(), kind: z.string(),
    title: z.string(), body: z.string(), url: z.string(), at: Stamp,
    read: z.boolean() })) });
export type Notifications = z.infer<typeof Notifications>;

/** The concept previews of an order, for the client to look at and
 * pick from (LEDGER 4qp: the client picks, nobody on our side). The
 * pictures carry no words; each concept's headline is text, in both
 * languages. `image` is a path served with the same sign-in. */
export const Concept = z.strictObject({
  id: z.string(), headline: z.strictObject({ en: z.string(),
    ar: z.string() }), image: z.string(),
  /** The print of the picture shown; send it back with the pick. */
  print: z.string().optional() });
export const ConceptState = z.enum(["none", "ready", "picked",
  "more-asked"]);
/** Whether "none of these: five new ones" is open (once for an order). */
export const ConceptMore = z.enum(["available", "asked", "used",
  "unavailable"]);
export const Concepts = z.strictObject({
  order: z.string(), job: z.string().nullable(), state: ConceptState,
  more: ConceptMore,
  concepts: z.array(Concept),
  pick: z.nullable(z.strictObject({ concept: z.string(),
    comments: z.string(), at: Stamp, by: z.string(),
    /** When the pick locked: at once, no window (LEDGER 4yc). */
    changeUntil: Stamp,
    /** Seconds left to change it, by the store's clock; 0 = locked. */
    secondsLeft: z.number().int() })),
});
export type Concepts = z.infer<typeof Concepts>;
export const PickBody = z.strictObject({
  concept: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/),
  comments: z.string().trim().max(WORDS_MAX.concept).optional(),
  print: z.string().regex(/^[0-9a-f]{64}$/).optional(),
});

/** The confirmed brief, read back in plain words (LEDGER 4qp). */
export const Brief = z.strictObject({
  state: z.enum(["none", "drafting", "ready", "approved"]),
  /** What we make, one plain line each. */
  make: z.array(z.string()), pages: z.array(z.string()),
  languages: z.array(z.string()), vision: z.string(),
  approvedAt: Stamp.nullable(),
  /** The print of the list shown: confirm and approve send it back. */
  list: z.string(),
});
export type Brief = z.infer<typeof Brief>;
export const MoreBody = z.strictObject({
  why: z.string().trim().max(WORDS_MAX.concept).optional() });

/** The support page's form (LEDGER 4rm): what the form takes, and what
 * a signed-in client is shown before filling it in. */
export const SupportTopic = z.enum(["complaint", "payment", "delivery",
  "account", "other"]);
export const SupportBody = z.strictObject({ topic: SupportTopic,
  order: z.string().trim().max(80).optional(),
  message: z.string().trim().min(1).max(WORDS_MAX.support),
  lang: z.enum(["en", "ar"]).optional() });
export type SupportBody = z.infer<typeof SupportBody>;
export const SupportForm = z.strictObject({ email: z.string(),
  topics: z.array(SupportTopic), orders: z.array(z.string()) });
export const SupportFiled = z.strictObject({ ok: z.literal(true),
  ref: z.string() });

/** The chat about the concepts (LEDGER 4rq): what was said, and the one
 * adjustment said back and waiting for the client's yes. */
export const ConceptChat = z.strictObject({
  turns: z.array(z.strictObject({ from: z.string(), text: z.string() })),
  pending: z.nullable(z.strictObject({ concept: z.string(),
    change: z.string() })),
});
export type ConceptChat = z.infer<typeof ConceptChat>;
/** The account manager's answer; `adjusted` when one was filed. */
export const ConceptSaid = z.strictObject({ say: z.string(),
  adjusted: z.boolean() });
export type ConceptSaid = z.infer<typeof ConceptSaid>;
