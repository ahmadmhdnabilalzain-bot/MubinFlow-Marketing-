// Work already made does not leave with a picture the client has refused
// since: release_request through the real tool host.
import { describe, expect, it } from "vitest";
import {
  marketingConsentAsk, marketingPrint,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import { CLIENT, m2aRig, runFor, storeDoc } from "./m2a-kit";

const bytes = new Uint8Array([7, 7, 7]);
const print = marketingPrint(bytes);
const at = (s: number) => `2026-12-06T09:00:0${s}.000Z`;
const UPDATE = { client: CLIENT, action: "send-client-update",
  summary: "Here is the update", ref: { artifact: "client-update",
    version: 1 } };

/** A picture on file, and an update whose words name it. */
async function made(said: string) {
  const r = await m2aRig();
  const put = await r.ports.files.put(CLIENT, { purpose: "evidence",
    bytes, extension: "png" });
  if (!put.ok) throw new Error(put.message);
  await r.ports.store.create(CLIENT, "picture-look", { client: CLIENT,
    print, privateData: false, face: false, child: false, at: at(0) });
  const id = await marketingConsentAsk(r.ports.store, { client: CLIENT,
    kind: "picture", subject: print, words: "May we use it?", at: at(1),
    chat: "intake-chat/website" });
  await r.ports.store.create(CLIENT, "consent-said", { client: CLIENT,
    id: "s1", chat: "intake-chat/website", at: at(2), subject: print,
    says: said.startsWith("yes") ? "yes" : "no" });
  await r.ports.store.create(CLIENT, "web-material", { client: CLIENT,
    name: "shop-front", ref: put.ref, from: "upload", source: "upload",
    date: at(1), permission: "client: yes", shows: "their shop front",
    width: 900, height: 600, covered: [], product: null, print,
    consent: id! });
  await r.ports.store.create(CLIENT, "intake-chat", { client: CLIENT,
    order: "o1", service: "website", status: "open", scenario: "upgrade",
    turns: [{ from: "client", at: at(2), text: said }], floor: {},
    benchmarks: [], brief: {}, briefVersion: 0, uploads: [], study: null,
    ready: false, startedAt: at(0) } as never);
  let named = false;
  await storeDoc(r, "client-update", 1, "draft", {}, CLIENT, false,
    (b: unknown) => JSON.parse(JSON.stringify(b, (_k, v) => {
      if (named || typeof v !== "string" || v.length < 25) return v;
      named = true;
      return "shop-front";
    }).replace(/[\u0600-\u06FF]/g, "a")));
  const tools = marketingToolHost(r.ports, { flagAction: async () =>
    ({ ok: true, flags: [] }) } as never, {});
  const { host } = await runFor({ ...r, tools }, "account-manager",
    "show", "client-update");
  const answer = await host.call("release_request", UPDATE) as
    { ok: boolean; message: string };
  const rows = await r.ports.store.list(CLIENT, "alarm");
  const figures = rows.ok ? rows.records.map((x) => x.record.figures) : [];
  return { named, answer, rows: figures.length, figures };
}

describe("release of made work", () => {
  it("holds a piece that names a picture refused since", async () => {
    const x = await made("no, take it down");
    expect(x.named).toBe(true);
    expect(x.answer.ok).toBe(false);
    expect(x.answer.message).toMatch(/shop-front/);
    expect(x.rows).toBe(1);
  });

  it("names the piece by its key, so another's row is its own",
    async () => {
      const x = await made("no, take it down");
      expect(x.figures[0]).toMatch(/^client-update 2026-W49 is held/);
    });

  it("does not hold it on the client's yes", async () => {
    const x = await made("yes please");
    expect(x.answer.message ?? "").not.toMatch(/not left in use/);
    expect(x.rows).toBe(0);
  });
});
