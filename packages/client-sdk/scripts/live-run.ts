// A live run of the SDK against a running apps/web (scripted sign-in)
// that touches every route in the table, then checks none was missed.
// Usage: node --import tsx scripts/live-run.ts <baseUrl> <email> <order>
import { createClient, memoryStore, ROUTE_TABLE, type Result }
  from "../src";

const [base = "http://localhost:3951/marketing/api/v1",
  email = "owner@kestrel.example",
  order = "kestrel-bakery-2026-12-20-45d"] = process.argv.slice(2);
const hide = (s: string) => s.replace(/(mf[ar]_)[\w-]{6}[\w-]*/g, "$1…");
const short = (s: string) => s.length > 150 ? `${s.slice(0, 150)}…` : s;
let bad = 0;
const check = (what: string, yes: boolean) => {
  console.log(`  [${yes ? "PASS" : "FAIL"}] ${what}`);
  if (!yes) bad++;
};
const covered = new Set<string>();

/** One route: shows the result, passes when it is ok or one of the
 * typed failures the route may honestly give for this seed. */
async function step(id: string, r: Promise<Result<unknown>>,
  allow: string[] = []) {
  covered.add(id);
  const x = await r;
  const kind = x.ok ? "ok" : x.error.kind;
  console.log(`${id}\n  ${short(hide(JSON.stringify(x.ok ? x.value
    : x.error)))}`);
  check(`${id}: ${kind}`, kind === "ok" || allow.includes(kind));
  return x;
}

const store = memoryStore();
const client = createClient({ baseUrl: base, store, language: "en",
  deviceName: "sdk-live-run" });
const events: string[] = [];
client.onAuthChange((e) => events.push(e));
console.log(`$ SDK against ${base} as ${email}`);

const sent = await step("code", client.requestCode(email));
const code = sent.ok ? (sent.value as { devCode?: string }).devCode : "";
await step("token", client.verifyCode(email, code ?? "000000"));
check("signed in", await client.isSignedIn());

const me = await step("me", client.me());
check("me gives the client's email", me.ok
  && (me.value as { email: string }).email === email);
await step("home", client.home());
const orders = await step("orders", client.orders());
check("orders has the seeded order", orders.ok
  && JSON.stringify(orders.value).includes(order));
await step("order", client.order(order));
const nope = await step("order", client.order("not-mine"), ["not-found"]);
check("a missing order is a typed not-found",
  !nope.ok && nope.error.kind === "not-found");
await step("questions", client.questions());
await step("answer", client.answer({ "who.for": "Families in Dubai" }),
  ["bad-request", "conflict"]);
await step("reports", client.reports(30));
await step("accounts", client.accounts());
await step("notes", client.notes());
await step("messages", client.thread());
await step("say", client.reply("Hello from the SDK"),
  ["conflict", "bad-request"]);
await step("read", client.markThreadRead());
await step("confirm", client.confirmBrief("confirm"),
  ["conflict", "bad-request"]);
await step("concepts", client.concepts(order));
await step("pick", client.pick(order, "bold-1", "this one"),
  ["conflict", "bad-request", "not-found"]);
await step("concepts-more", client.more(order, "none fit"),
  ["conflict", "bad-request", "not-found"]);
await step("brief", client.brief());
await step("brief-approve", client.approveBrief(), ["conflict"]);
await step("push-key", client.pushKey(), ["unavailable"]);
const saved = await step("push-save", client.pushSave({ kind: "mobile",
  platform: "ios", token: "ExponentPushToken[live-run-token]" }));
const pushId = saved.ok ? (saved.value as { id: string }).id : "none";
await step("push-remove", client.pushRemove(pushId));
await step("notifications", client.inbox());
await step("notifications-read", client.inboxMarkRead());

// a second device, ended from the first
const other = createClient({ baseUrl: base, language: "ar",
  deviceName: "second phone" });
const c2 = await other.requestCode(email);
await other.verifyCode(email, c2.ok ? c2.value.devCode ?? "" : "");
const list = await step("devices", client.devices());
check("two devices are listed", list.ok
  && (list.value as { devices: unknown[] }).devices.length >= 2);
const second = list.ok ? (list.value as { devices: { id: string;
  current: boolean }[] }).devices.find((d) => !d.current) : undefined;
await step("device-end", client.endDevice(second?.id ?? "none"));
check("the ended device is signed out", (await other.me()).ok === false);

const before = await store.get();
await step("refresh", client.refresh());
const after = await store.get();
check("refresh rotated both tokens", !!before && !!after
  && before.accessToken !== after.accessToken
  && before.refreshToken !== after.refreshToken);
check("the new pair works", (await client.me()).ok);
const replay = await fetch(`${base}/auth/refresh`, { method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ refreshToken: before!.refreshToken }) });
check(`a replayed refresh is refused (HTTP ${replay.status})`,
  replay.status === 401);
const ended = await client.me();
check("the replay ended the device: signed out",
  !ended.ok && ended.error.kind === "unauthenticated"
  && !(await client.isSignedIn()));

const c3 = await client.requestCode(email);
await client.verifyCode(email, c3.ok ? c3.value.devCode ?? "" : "");
await step("revoke", client.signOut());
check("calls after revoke are signed out", (await client.me()).ok === false);

let limited: Result<unknown> | null = null;
let header: string | null = null;
for (let n = 0; n < 12 && (!limited || limited.ok); n++) {
  const r = await fetch(`${base}/auth/code`, { method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "flood@kestrel.example" }) });
  header = r.headers.get("retry-after");
  if (r.status === 429) break;
  limited = await client.requestCode("flood@kestrel.example");
}
limited = await client.requestCode("flood@kestrel.example");
console.log(`429 result: ${JSON.stringify(limited && !limited.ok
  ? limited.error : limited)}; raw Retry-After header: ${header}`);
check("the 429 is typed and carries Retry-After seconds",
  !!limited && !limited.ok && limited.error.kind === "rate-limited"
  && limited.error.retryAfterSeconds === 600);

const missed = ROUTE_TABLE.map((r) => r.id).filter((i) => !covered.has(i));
check(`every route was driven (${covered.size} of `
  + `${ROUTE_TABLE.length}; missed: ${missed.join(", ") || "none"})`,
missed.length === 0);
console.log(`auth events: ${events.join(", ")}`);
console.log(bad === 0 ? "ALL CHECKS PASSED" : `${bad} CHECK(S) FAILED`);
process.exit(bad === 0 ? 0 : 1);
