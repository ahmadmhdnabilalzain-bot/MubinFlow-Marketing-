// The scripted vendors: what X and Meta would answer. They stand only
// where a vendor stands, behind each connector's own HTTP seam. Each
// counts what it was asked, so a test can say "acted once".
import {
  at, igMeta,
} from "../../connect-meta/tests/wkit";
import { healthy, json, on, scripted as metaScripted }
  from "../../connect-meta/tests/kit";

type Req = { method: string; url: string; headers?: Record<string, string>;
  body?: Uint8Array };
const enc = (v: unknown) => new TextEncoder().encode(JSON.stringify(v));
const reply = (status: number, v: unknown) => ({ status, headers: {
  "content-type": "application/json" }, body: enc(v) });

/** What the scripted vendors did, for the account and the asserts. */
export type VendorLog = { xPosts: string[]; xReads: number;
  tokens: string[]; xMedia: number; xMediaIds: string[][] };

/** A scripted X: sign-in's token exchange, the account, a post. */
export function scriptedXVendor(followers: () => number) {
  const log: VendorLog = { xPosts: [], xReads: 0, tokens: [], xMedia: 0,
    xMediaIds: [] };
  const http = async (r: Req) => {
    const u = new URL(r.url);
    if (u.pathname === "/2/oauth2/token") {
      log.tokens.push("x");
      return reply(200, { access_token: "X-ACCESS-0001",
        refresh_token: "X-REFRESH-0001", expires_in: 7200,
        token_type: "bearer", scope: "tweet.read tweet.write users.read" });
    }
    if (u.pathname === "/2/users/me") { log.xReads += 1;
      return reply(200, { data: { id: "4242", username: "rimalcafe",
        name: "Rimal Cafe", public_metrics: { followers_count: followers(),
          following_count: 30, tweet_count: 77 + log.xPosts.length,
          listed_count: 2 } } }); }
    if (u.pathname === "/2/users/4242/tweets") {
      // the account's own posts, with the figures X holds for them
      return reply(200, { data: log.xPosts.map((text, i) => ({
        id: String(5001 + i), text, created_at: "2026-12-11T10:00:00.000Z",
        public_metrics: { like_count: 3 + i, reply_count: 1,
          repost_count: 0, quote_count: 0, bookmark_count: 1,
          impression_count: 100 + 10 * i + log.xReads } })),
      meta: { result_count: log.xPosts.length } });
    }
    if (u.pathname === "/2/media/upload" && r.method === "POST") {
      log.xMedia += 1;
      return reply(200, { data: { id: String(900000 + log.xMedia) } });
    }
    if (u.pathname === "/2/tweets" && r.method === "POST") {
      const sent = JSON.parse(new TextDecoder().decode(r.body));
      const text = sent.text;
      log.xMediaIds.push(sent.media?.media_ids ?? []);
      log.xPosts.push(text);
      return reply(201, { data: { id: String(5000 + log.xPosts.length),
        text } });
    }
    return reply(404, { title: "Not Found", detail: "no route" });
  };
  return { http, log };
}

import {
  at as ttAt, ok as ttOk, scripted as ttScripted, tokens as ttTokens,
  user as ttUser,
} from "../../connect-tiktok/tests/kit";
import { server as ttServer } from "../../connect-tiktok/tests/pkit";

/** A scripted TikTok: sign-in, the account, posts taken, and the
 * list of videos (the figures) as `videos()` says each day. */
export function scriptedTikTok(videos: () => object[],
  followers: () => number) {
  const srv = ttServer();
  const list = ttAt("POST", "/v2/video/list/", () => ttOk({
    videos: videos(), cursor: 0, has_more: false }));
  const t = ttScripted(ttTokens().h,
    ttUser({ follower_count: followers() }), list, ...srv.handlers);
  const user = ttAt("GET", "/v2/user/info/", () => ttOk({ user: {
    open_id: "open-id-demo-1", display_name: "Rimal Cafe",
    username: "rimalcafe", is_verified: false,
    follower_count: followers(), following_count: 30, likes_count: 9000,
    video_count: videos().length } }));
  const all = ttScripted(ttTokens().h, user, list, ...srv.handlers);
  void t;
  return { http: all.http, seen: srv.seen, calls: all.seen };
}

export { at, healthy, igMeta, json, on, metaScripted };

/** A scripted Stripe: one hosted page for each order, and the signed
 * call-back it would send (the signature as Stripe's pages say). */
import { createHmac } from "node:crypto";

export function scriptedStripe(webhookSecret: string) {
  const sessions: { id: string; form: string }[] = [];
  const http = async (r: { body?: string }) => {
    const id = `cs_road_${sessions.length + 1}`;
    sessions.push({ id, form: r.body ?? "" });
    return { status: 200, body: JSON.stringify({ id,
      url: `https://pay.example.test/${id}` }) };
  };
  const event = (o: { session: string; client: string; period: string;
    amount: number; paid?: boolean; id: string }, nowMs: number) => {
    const body = JSON.stringify({ id: o.id,
      type: o.paid === false ? "checkout.session.async_payment_failed"
        : "checkout.session.completed", data: { object: { id: o.session,
        payment_status: o.paid === false ? "unpaid" : "paid",
        amount_total: o.amount, currency: "aed", metadata: {
          client: o.client, period: o.period } } } });
    const t = Math.floor(nowMs / 1000);
    return { body, signature: `t=${t},v1=${createHmac("sha256",
      webhookSecret).update(`${t}.${body}`).digest("hex")}` };
  };
  return { http, sessions, event };
}

/** A scripted Meta for the client's Instagram account: the account
 * and its permissions, the writes of a post, and thirty days of
 * figures that `reach(day)` and `post(ageHours)` give. */
import { igMeta as igWrites } from "../../connect-meta/tests/wkit";
import { healthy as metaHealthy, json as metaJson, on as metaOn,
  scripted as metaScript } from "../../connect-meta/tests/kit";

export function scriptedMeta(o: { reach: (day: string) => number;
  postReach: (ageHours: number, nth: number) => number;
  now: () => number }) {
  const writes = igWrites();
  const posted: { id: string; at: number }[] = [];
  const q = (u: URL, k: string) => u.searchParams.get(k) ?? "";
  const insights = metaOn("2001/insights", (u) => {
    const m = q(u, "metric");
    if (m === "online_followers") return metaJson(200, { data: [{
      name: m, period: "lifetime", values: [{ value: { "14": 90 } }] }] });
    if (m === "follower_demographics") return metaJson(200, { data: [{
      name: m, total_value: { breakdowns: [{ dimension_keys: ["timeframe",
        q(u, "breakdown")], results: [{ dimension_values: ["THIS_MONTH",
          "AE"], value: 7 }] }] } }] });
    const day = new Date(Number(q(u, "since")) * 1000).toISOString()
      .slice(0, 10);
    return metaJson(200, { data: m.split(",").map((name) => ({ name,
      period: "day", total_value: { value: name === "reach"
        ? o.reach(day) : 40 } })) });
  });
  const media = metaOn("2001/media", (_u, r) => r.method !== "GET"
    ? undefined : metaJson(200, { data: posted.map((p) => ({ id: p.id,
      media_type: "IMAGE", media_product_type: "FEED",
      timestamp: new Date(p.at).toISOString().replace("Z", "+0000"),
      permalink: `https://www.instagram.com/p/${p.id}/`, like_count: 5,
      comments_count: 1 })) }));
  const postInsights = metaOn(/^\d+\/insights$/, (u) => {
    const id = u.pathname.split("/").at(-2)!.replace(/^v[\d.]+/, "");
    const nth = posted.findIndex((x) => u.pathname.includes(x.id));
    const p = posted[nth];
    void id;
    const age = p ? (o.now() - p.at) / 3_600_000 : 0;
    return metaJson(200, { data: q(u, "metric").split(",")
      .filter((n) => n !== "saved").map((name) => ({ name,
        period: "lifetime", values: [{ value: name === "reach"
          ? o.postReach(age, nth) : 3 }] })) });
  });
  // what the platform now holds: a post is listed once it is published
  const published = metaOn("2001/media_publish", (_u, r) => {
    if (r.method !== "POST") return undefined;
    const form = new URLSearchParams(new TextDecoder().decode(r.body));
    void form;
    const id = String(18001 + posted.length);
    posted.push({ id, at: o.now() });
    return metaJson(200, { id });
  });
  const s = metaScript(published, ...writes.handlers, insights, media,
    postInsights);
  void metaHealthy;
  return { http: s.http, seen: s.seen, writes: writes.seen, posted };
}
