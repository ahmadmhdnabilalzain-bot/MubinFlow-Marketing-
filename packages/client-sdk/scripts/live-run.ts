// A live run of the SDK against a running apps/web (scripted sign-in):
// sign in, /me, /orders, refresh, a stolen refresh token, revoke.
// Usage: node --import tsx scripts/live-run.ts <baseUrl> <email>
import { createClient, memoryStore, type Result } from "../src";

const [base = "http://localhost:3951/marketing/api/v1",
  email = "owner@kestrel.example"] = process.argv.slice(2);
const hide = (s: string) => s.replace(/(mf[ar]_)[\w-]{6}[\w-]*/g, "$1…");
const say = (label: string, r: Result<unknown>) => console.log(
  `${label}\n  ${hide(JSON.stringify(r.ok ? r.value : r.error))}`);
let bad = 0;
const check = (what: string, yes: boolean) => {
  console.log(`  [${yes ? "PASS" : "FAIL"}] ${what}`);
  if (!yes) bad++;
};

const store = memoryStore();
const client = createClient({ baseUrl: base, store, language: "en",
  deviceName: "sdk-live-run" });
const events: string[] = [];
client.onAuthChange((e) => events.push(e));

console.log(`$ SDK against ${base} as ${email}`);
const sent = await client.requestCode(email);
say("requestCode", sent);
const devCode = sent.ok ? sent.value.devCode : undefined;
check("scripted provider returned a dev code", !!devCode);
const signed = await client.verifyCode(email, devCode ?? "000000");
say("verifyCode", signed);
check("signed in", signed.ok && (await client.isSignedIn()));

const me = await client.me();
say("me", me);
check("me gives the client's email", me.ok && me.value.email === email);
const orders = await client.orders();
say("orders", orders);
check("orders has an order", orders.ok && orders.value.orders.length > 0);
if (orders.ok && orders.value.orders[0]) {
  const o = await client.order(orders.value.orders[0].id);
  say("order(first)", o);
  check("order detail has a timeline", o.ok && o.value.timeline.length > 0);
}
const nope = await client.order("not-mine");
say("order(not-mine)", nope);
check("a missing order is a typed not-found",
  !nope.ok && nope.error.kind === "not-found");
for (const [n, r] of [["home", await client.home()],
  ["reports", await client.reports(30)], ["devices", await client.devices()],
  ["accounts", await client.accounts()]] as const) {
  check(`${n} answers`, r.ok);
}

const before = await store.get();
const renewed = await client.refresh();
say("refresh", renewed);
const after = await store.get();
check("refresh rotated both tokens", !!before && !!after
  && before.accessToken !== after.accessToken
  && before.refreshToken !== after.refreshToken);
check("the new pair works", (await client.me()).ok);

const stolen = before!.refreshToken; // spent by the refresh above
const replay = await fetch(`${base}/auth/refresh`, { method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ refreshToken: stolen }) });
console.log(`replayed the spent refresh token -> HTTP ${replay.status}`);
check("a replayed refresh is refused (401)", replay.status === 401);
const ended = await client.me();
say("me after the replay", ended);
check("the replay ended the device: the next call is signed out",
  !ended.ok && ended.error.kind === "unauthenticated");
check("the SDK forgot the tokens", !(await client.isSignedIn()));

const again = await client.verifyCode(email, "000000");
check("a spent code is refused", !again.ok);
const s2 = await client.requestCode(email);
const code2 = s2.ok ? s2.value.devCode : undefined;
check("a fresh sign-in works", (await client.verifyCode(email,
  code2 ?? "000000")).ok);
const rev = await client.signOut();
say("signOut (revoke)", rev);
check("revoke ok and tokens forgotten", rev.ok
  && !(await client.isSignedIn()));
check("calls after revoke are signed out", (await client.me()).ok === false);
let limited: Result<unknown> | null = null;
for (let n = 0; n < 12 && (!limited || limited.ok); n++) {
  limited = await client.requestCode("flood@kestrel.example");
}
say("requestCode x12 (same e-mail)", limited!);
check("the server's 429 is a typed rate-limited result",
  !limited!.ok && limited!.error.kind === "rate-limited");
console.log(`auth events: ${events.join(", ")}`);
console.log(bad === 0 ? "ALL CHECKS PASSED" : `${bad} CHECK(S) FAILED`);
process.exit(bad === 0 ? 0 : 1);
