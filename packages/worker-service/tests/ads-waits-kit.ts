// A YouTube-only ads order whose one ad is a film, run hour by hour with
// the order net and the delay lines on, as the service's tick runs them.
// The film watcher and the signer are stand-ins.
import { delayFollow } from "../src/delay-lines";
import { orderNet } from "../src/order-net";
import { adsOrderWatch } from "../src/ads-core";
import { preflightMaker } from "../src/ads-preflight";
import { adsPreviewOver } from "../src/ads-preview";
import { at, C, FORM, ORDER, own, rig, START } from "./ads-kit";
import { yesSigner } from "./ads-sign-kit";

export const WATCH_HELD = "no yes is on record for watching films";
const clear = async () => ({ verdict: "clear" as const, why: "good",
  costMicros: 0 });
const YOUTUBE = { ...FORM,
  platforms: [{ platform: "youtube" as const, adAccount: "yt_1" }] };

export function youtube() {
  const r = rig({ form: YOUTUBE, writes: ["youtube"] });
  r.ports.capSeat = async () => ({ yes: true, words: "the cap is fine" });
  r.ports.bid = async () => ({ aed: 1, why: "local searches are cheap" });
  /** `file`: the client's own film file has come. `held`: the watcher's
   * wait. `refused`: the signer says no, and it stands. */
  const film = { file: true, held: WATCH_HELD as string | null,
    refused: false };
  const signer = { ...yesSigner,
    report: async () => film.held ? { waits: film.held }
      : { note: "REPORT", bytes: new Uint8Array([1]) },
    read: () => async () => film.refused
      ? { verdict: "failed" as const, why: "refused", costMicros: 0 }
      : clear() };
  const ad = (platform: "youtube") => ({ id: `cr-${platform}`, platform,
    text: { en: "Fresh bread", ar: "" }, film: "https://youtu.be/abc",
    ...(film.file ? { filmFile: "c/f.mp4" } : {}) });
  const inner = Object.assign(async () => [ad("youtube")],
    { fresh: async () => ad("youtube") });
  const make = preflightMaker(r.e, inner, clear, signer,
    async () => undefined, () => START);
  r.ports.preview = { ...adsPreviewOver(r.e, make, () => START),
    acts: async () => r.st.acts };
  r.ports.mediaPrint = async () => "f".repeat(64);
  const watch = adsOrderWatch(r.records, async () => [ORDER]);
  let hour = 0;
  /** The service's passes up to this many days after payment. */
  const days = async (n: number) => {
    for (; hour <= n * 24; hour++) {
      await r.tick(at(hour));
      await orderNet(r.e, C, at(hour));
      await delayFollow(r.e, C, at(hour));
    }
  };
  const start = async () => {
    await r.pay(); r.st.linked = [own("youtube" as never)];
  };
  /** The account manager's open rows of the order net. */
  const rows = async () => {
    const l = await r.e.host.ports.store.list(C, "alarm");
    return !l.ok ? [] : l.records.map((x) => x.record as {
      subject: string; figures: string; closedAt?: string });
  };
  const matters = async () => (await r.records.list<{ kind: string;
    status: string; reasons: string[] }>("senior-queue"))
    .map((x) => ({ key: x.key, ...x.value }));
  const delays = async () => (await r.msgs() as { en: string;
    kind?: string }[]).filter((m) => m.kind === "delay").map((m) => m.en);
  const fact = async () => (await watch.facts(C))[0]!;
  return { r, film, days, start, rows, matters, delays, fact };
}
