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
  tokens: string[] };

/** A scripted X: sign-in's token exchange, the account, a post. */
export function scriptedXVendor(followers: () => number) {
  const log: VendorLog = { xPosts: [], xReads: 0, tokens: [] };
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
    if (u.pathname === "/2/tweets" && r.method === "POST") {
      const text = JSON.parse(new TextDecoder().decode(r.body)).text;
      log.xPosts.push(text);
      return reply(201, { data: { id: String(5000 + log.xPosts.length),
        text } });
    }
    return reply(404, { title: "Not Found", detail: "no route" });
  };
  return { http, log };
}

export { at, healthy, igMeta, json, on, metaScripted };
