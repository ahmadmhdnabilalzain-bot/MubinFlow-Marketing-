// The client: one typed function for every endpoint, the sign-in
// helpers, and the rule for expired tokens. Runs in React Native,
// browsers and Node: it needs only `fetch`.
import { send, type Fetch, type Input, type RouteId, type Wire }
  from "./http";
import { fail, failure, ok, type Result } from "./result";
import { Session } from "./session";
import { memoryStore, type TokenStore } from "./store";
import type {
  Accounts, AuthEvent, Brief, CodeAnswer, Concepts, ConceptsChat,
  ConceptsSaid, Devices, Home, Inbox,
  Language, Marked, Me, Notes, Ok, OrderDetail, Orders, PushBody, PushKey,
  PushSaved, Questions, Reports, SignedIn, SupportBody, SupportForm,
  SupportSent, Thread, Tokens,
} from "./types";

export type ClientOptions = {
  /** e.g. https://mubinflow.ae/marketing/api/v1 */
  baseUrl: string;
  language?: Language;
  fetch?: Fetch;
  store?: TokenStore;
  /** Names this device in "my devices" (up to 60 characters). */
  deviceName?: string;
  now?: () => number;
  /** Renew an access token this long before it ends. */
  refreshSkewSeconds?: number;
  timeoutMs?: number;
};

export function createClient(o: ClientOptions) {
  const wire: Wire = { baseUrl: o.baseUrl, language: o.language ?? "en",
    fetch: o.fetch ?? ((u, i) => fetch(u, i)),
    now: o.now ?? Date.now, timeoutMs: o.timeoutMs ?? 20_000 };
  const session = new Session(wire, o.store ?? memoryStore(),
    (o.refreshSkewSeconds ?? 30) * 1000);

  /** A call for a signed-in person: renews the token when needed. */
  async function authed<T>(id: RouteId, i: Input = {}):
  Promise<Result<T>> {
    try {
      const a = await session.access();
      if (!a.ok) return a;
      const first = await send(wire, id, i, a.value.accessToken);
      if (first.ok || first.error.kind !== "unauthenticated") {
        return first as Result<T>;
      }
      const again = await session.refresh(a.value.accessToken);
      if (!again.ok) return again;
      return await send(wire, id, i, again.value.accessToken) as Result<T>;
    } catch (e) { return unexpected(e); }
  }
  async function open<T>(id: RouteId, i: Input): Promise<Result<T>> {
    try { return await send(wire, id, i, null) as Result<T>; }
    catch (e) { return unexpected(e); }
  }

  return {
    // — sign in (the e-mailed one-time code; never a phone) —
    requestCode: (email: string) =>
      open<CodeAnswer>("code", { body: { email } }),
    async verifyCode(email: string, code: string):
    Promise<Result<SignedIn>> {
      const r = await open<Tokens>("token", { body: { email, code,
        device: (o.deviceName ?? "mobile").slice(0, 60) } });
      if (!r.ok) return r;
      try {
        const s = await session.keep(r.value, true);
        return ok({ device: s.device, accessExpiresAt: s.accessExpiresAt });
      } catch (e) { return unexpected(e); }
    },
    /** Ends this device on the server and always forgets the tokens. */
    async signOut(): Promise<Result<Ok>> {
      let r: Result<Ok> = ok({ ok: true });
      try {
        await session.settled();
        const t = await session.current();
        if (t) r = await open<Ok>("revoke", { body: {
          refreshToken: t.refreshToken } });
        await session.drop();
      } catch (e) { r = unexpected(e); }
      return r;
    },
    /** Renews now; calls do this by themselves when they need to. */
    async refresh(): Promise<Result<SignedIn>> {
      const t = await session.current();
      if (!t) return fail(failure(401, "not-signed-in", "sign in first",
        "unauthenticated"));
      const r = await session.refresh(t.accessToken);
      return r.ok ? ok({ device: r.value.device,
        accessExpiresAt: r.value.accessExpiresAt }) : r;
    },
    isSignedIn: async () => (await session.current()) !== null,
    onAuthChange: (f: (e: AuthEvent) => void) => session.on(f),

    /** Changes the language of later requests ("en" or "ar"). */
    setLanguage: (l: Language) => { wire.language = l; },

    // — the client's own data —
    me: () => authed<Me>("me"),
    home: () => authed<Home>("home"),
    orders: () => authed<Orders>("orders"),
    order: (id: string) => authed<OrderDetail>("order", { id }),
    questions: () => authed<Questions>("questions"),
    answer: (answers: Record<string, string>) =>
      authed<Ok>("answer", { body: { answers } }),
    reports: (span?: 30 | 90) => authed<Reports>("reports",
      span ? { query: { span } } : {}),
    accounts: () => authed<Accounts>("accounts"),
    notes: () => authed<Notes>("notes"),

    // — the message thread (chats, deliveries, reminders, notices) —
    thread: () => authed<Thread>("messages"),
    reply: (text: string, to: { chat?: "intake" | "adjust";
      job?: string } = {}) => authed<Ok>("say", { body: { text, ...to } }),
    markThreadRead: () => authed<Marked>("read", { body: {} }),
    // `shown`: the brief's `list`; without it the list is asked again
    confirmBrief: (text: string, shown?: string) =>
      authed<Ok>("confirm", { body: { text, shown } }),

    // — concepts and the brief —
    concepts: (order: string) =>
      authed<Concepts>("concepts", { id: order }),
    pick: (order: string, concept: string, comments?: string) =>
      authed<Ok>("pick", { id: order, body: { concept,
        ...(comments ? { comments } : {}) } }),
    more: (order: string, why?: string) =>
      authed<Ok>("concepts-more", { id: order,
        body: why ? { why } : {} }),
    conceptsChat: (order: string) =>
      authed<ConceptsChat>("concepts-chat", { id: order }),
    conceptsSay: (order: string, text: string) =>
      authed<ConceptsSaid>("concepts-say", { id: order,
        body: { text } }),
    brief: () => authed<Brief>("brief"),
    approveBrief: (shown?: string) =>
      authed<Ok>("brief-approve", { body: { shown } }),

    // — help from the team —
    supportForm: () => authed<SupportForm>("support-form"),
    support: (b: SupportBody) => authed<SupportSent>("support",
      { body: b }),

    // — notifications and this phone —
    pushKey: () => authed<PushKey>("push-key"),
    pushSave: (b: PushBody) => authed<PushSaved>("push-save", { body: b }),
    pushRemove: (id: string) => authed<Ok>("push-remove", { id }),
    inbox: () => authed<Inbox>("notifications"),
    inboxMarkRead: () => authed<Ok>("notifications-read", { body: {} }),

    // — my devices —
    devices: () => authed<Devices>("devices"),
    endDevice: (id: string) => authed<Ok>("device-end", { id }),
  };
}

export type Client = ReturnType<typeof createClient>;

const unexpected = (e: unknown): Result<never> => fail(failure(null,
  "unexpected", e instanceof Error ? e.message : "unexpected failure",
  "unexpected"));

/** Which SDK function serves which route. A route with no entry is a
 * type error here, and the drift test checks the functions exist. */
export const OPERATIONS: Record<RouteId, keyof Client> = {
  me: "me", home: "home", orders: "orders", order: "order",
  questions: "questions", answer: "answer", reports: "reports",
  accounts: "accounts", messages: "thread", say: "reply",
  read: "markThreadRead", confirm: "confirmBrief",
  concepts: "concepts", pick: "pick", "concepts-more": "more",
  "concepts-chat": "conceptsChat", "concepts-say": "conceptsSay",
  "support-form": "supportForm", support: "support",
  brief: "brief", "brief-approve": "approveBrief", notes: "notes",
  "push-key": "pushKey", "push-save": "pushSave",
  "push-remove": "pushRemove", notifications: "inbox",
  "notifications-read": "inboxMarkRead", code: "requestCode",
  token: "verifyCode", refresh: "refresh", revoke: "signOut",
  devices: "devices", "device-end": "endDevice",
};
