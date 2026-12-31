// The state one walk of the road shares: the world, the sign-up
// service, the vendors' scripts, the client, and the account.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { freshDb } from "../../host-prod/tests/kit";
import { accountBook } from "./account";
import {
  scriptedMeta, scriptedStripe, scriptedTikTok, scriptedXVendor,
} from "./vendors";
import type { HostConfigInput } from "@payroll/marketing-host-prod";
import { openWorld, ROAD_CONFIG, ROAD_WITH_META } from "./world";
import type { RoadOptions } from "./world";

export const START = "2026-12-07T05:00:00.000Z";
/** An order is for a period that has not begun: the day of sign-up. */
export const PERIOD = "2026-12-07-30d";

/** The 72-hour reach of each post in the order they went out: the
 * first is the approved picture, then twelve daily posts, the eighth
 * of them a poor one. */
export const FINAL = [100, 100, 100, 100, 100, 100, 100, 200, 140, 30,
  150, 140, 90];
/** What the twelve daily posts say: five ask a question. */
export const WORDS = ["New today at the shop", "New today at the shop",
  "New today at the shop", "New today at the shop",
  "New today at the shop", "Question for you today: which flavour next",
  "Question for you today: which roast next",
  "Question for you today: which pastry next", "New today at the shop",
  "Question for you today: which cake next",
  "Question for you today: which drink next", "New today at the shop"];

/** The application's origin: each connector's one return address is
 * derived from it. */
const APP = { origin: "https://app.example.test" };

export type Person = { userId: string; name: string; role: string };

/** The film's source footage: fetched, never committed. Without it the
 * film editor's render is refused and the walk fails much later, on a
 * count of documents. */
const FOOTAGE = new URL("../../studio/assets/standin/scene.webm",
  import.meta.url);

export function needFootage(file: URL = FOOTAGE) {
  if (existsSync(fileURLToPath(file))) return;
  throw new Error("the road needs the studio's test media: run "
    + "pnpm --filter @payroll/marketing-studio assets");
}

export async function openRoad(config: HostConfigInput = ROAD_CONFIG,
  viewer?: RoadOptions["viewer"]) {
  needFootage();
  const db = await freshDb();
  const clock = { followers: 120, metaMs: 0 };
  const x = scriptedXVendor(() => clock.followers);
  const stripe = scriptedStripe("whsec_0001");
  const videos: object[] = [];
  const tiktok = scriptedTikTok(() => videos, () => clock.followers);
  const meta = scriptedMeta({
    reach: (d) => d >= "2026-12-14" && d <= "2026-12-20" ? 60 : 115,
    postReach: (h, n) => Math.round(FINAL[n] ?? 100) * (h >= 168 ? 1.1
      : h >= 72 ? 1 : h >= 24 ? 0.6 : 0.1),
    now: () => clock.metaMs });
  const http = () => ({ x: x.http, tiktok: tiktok.http,
    stripe: stripe.http, meta: meta.http });
  const w = await openWorld({ db, start: START,
    config: { ...config, app: APP }, http: http(), viewer });
  const r = { db, w, s: await w.services.signup(), acct: accountBook(), clock,
    x, stripe, tiktok, meta, period: PERIOD, client: "", order: "",
    owner: undefined as Person | undefined, session: "", waiting: [] as any[],
    mark: 0,
    pieces: [] as any[], answered: [] as string[], floored: [] as string[],
    refs: { picture: "", film: "" }, watched: viewer !== undefined,
    /** The operator turns Meta on: a second host over the same
     * database, the same clock. */
    async reopenWithMeta() {
      const at = r.w.time.iso();
      await r.w.stop();
      r.w = await openWorld({ db, start: at,
        config: { ...ROAD_WITH_META, app: APP }, http: http(), viewer });
      r.s = await r.w.services.signup();
      r.session = r.w.signIn(r.owner!, r.client);
    },
    stop: () => r.w.stop() };
  return r;
}
export type Road = Awaited<ReturnType<typeof openRoad>>;
