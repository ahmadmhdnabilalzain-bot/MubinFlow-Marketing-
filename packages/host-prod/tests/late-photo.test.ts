// A held picture step is freed by the client's own photo: sent in the
// chat after the order started, the intake is signed anew, the running
// order takes the photo, its held rows go and nothing is bought. The host,
// the chat, the order's port and the clock are the real ones; the model
// seats, the picture maker and the flow's filing of a record stand in.
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingIntakeChat } from "@payroll/marketing/marketing";
import {
  BRAND_NONE, BRIEF, GUARD, NEW_FLOOR, scripted, verdicts, YES,
} from "../../marketing/tests/marketing/services/intake-chat-kit";
import {
  JOBS, memoryRecords, SERVICE_DEFAULTS,
} from "@payroll/marketing-worker-service";
import { orderJobs } from "../../worker-service/src/website-order";
import { loadTools } from "../src";
import { websiteOrders } from "../src/runner-orders";
import { factsOf } from "../../../tools/lib/read-back.mjs";
import { orderAtPictures }
  // @ts-expect-error plain module of the tools
  from "../../../tools/fixtures/picture-remake-order.mjs";
import { CLIENT, freshDb, host } from "./kit";

const STEP = "website-visuals";
const answer = (task: string, readings: () => number) => {
  const version = /^Version: \w+$/m.exec(task)?.[0];
  if (version) {
    const v = readings() > 2 ? "approved" : "changes-asked";
    return `VERDICT: ${v}\n- The light is flat.\n{"taste":false}\n${version}`;
  }
  if (task.includes('"confirmed"')) {
    return '{"confirmed":true,"words":"I have it."}';
  }
  if (task.includes('"stands"')) {
    return '{"stands":false,"words":"Ruled."}';
  }
  return '{"settled":false,"words":"The light is flat."}';
};

const LIST = GUARD.deliverables;
const said = () => ({ say: `We deliver: ${LIST.join(", ")}.`,
  floor: NEW_FLOOR, brief: BRIEF, brandSource: BRAND_NONE, ...GUARD,
  deliverables: LIST, ready: true });

/** The real intake chat over the host's stores; its seat, reviewer and
 * the look at a picture are scripted. */
function chatOn(h: Awaited<ReturnType<typeof host>>) {
  return marketingIntakeChat({ ports: h.ports,
    agent: scripted(() => ({ say: "Hi" }), said, said).agent,
    reviewer: verdicts(YES).reviewer,
    looker: async () => ({ own: true, sharp: true, privateData: false,
      shows: "the shop front" }) } as never);
}

const okay = <T extends { ok: boolean }>(r: T) => {
  expect(r, JSON.stringify(r).slice(0, 600)).toMatchObject({ ok: true });
  return r as T & { ok: true };
};

/** The client confirms and the chat hands over: the signed bytes. */
async function signed(h: Awaited<ReturnType<typeof host>>,
  chat: ReturnType<typeof chatOn>) {
  okay(await chat.confirm(CLIENT, "Confirmed"));
  const { ref } = okay(await chat.handOver(CLIENT)) as unknown as
    { ref: string };
  const got = okay(await h.ports.files.read(CLIENT, ref));
  return (got as unknown as { bytes: Uint8Array }).bytes;
}

/** An order at its made picture, its chat handed over with no upload. */
async function world() {
  const h = await host(await freshDb());
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "late-"));
  fs.mkdirSync(path.join(dir, "docs"));
  const png = (n: string) => {
    const at = path.join(dir, `${n}.png`);
    fs.writeFileSync(at, n);
    return at;
  };
  const made = { artifact: STEP, role: "generation-specialist",
    kind: "make", files: [png("one")], orderFileVersion: 1 };
  const chat = chatOn(h);
  okay(await chat.start({ client: CLIENT, order: "o1",
    service: "website" }));
  okay(await chat.reply(CLIENT, "everything, I like example.com/cakes."));
  const intake = path.join(dir, "signed-intake.json");
  fs.writeFileSync(intake, await signed(h, chat));
  const file = path.join(dir, "order.json");
  const standing = { ...orderAtPictures(dir, [made]), jobNumber: "J-1",
    intake: { kind: "chat", file: intake } };
  // the client has confirmed the read-back of the signed brief
  const factsHash = crypto.createHash("sha256")
    .update(JSON.stringify(factsOf(standing))).digest("hex").slice(0, 16);
  fs.writeFileSync(file, JSON.stringify({ ...standing,
    readBack: { status: "confirmed", factsHash, talks: [] } }));
  const hold = path.join(dir, "hold.json");
  fs.writeFileSync(hold, '{"held":false,"needs":[]}');
  process.env["MF_JUDGING_HOLD_FILE"] = hold;
  delete process.env["MF_JUDGED_RUNS_FILE"];
  const n = { makes: 0, readings: 0, asks: 0 };
  const judge = { jobsRoot: dir, loopCfg: { reviewHold: { held: false } },
    ask: async ({ task }: { task: string }) => {
      n.asks += 1;
      if (/^Version: \w+$/m.test(task)) n.readings += 1;
      return { model: "claude-opus-5-6", costUsd: 0,
        units: { tokensIn: 1, tokensOut: 1 },
        text: answer(task, () => n.readings) };
    } };
  const make = async () => {
    n.makes += 1;
    return { records: [{ ...made, files: [png(`new${n.makes}`)] }] };
  };
  // the flow's filing of a record, without its brief and brand checks
  const flow = { main: async ([, at, rec]: string[]) => {
    const o = JSON.parse(fs.readFileSync(at!, "utf8"));
    const filed = JSON.parse(fs.readFileSync(rec!, "utf8"));
    if (filed.kind === "sign-off") o.signed.push(filed.artifact);
    else o.records.push(filed);
    fs.writeFileSync(at!, JSON.stringify(o));
  } };
  const port = websiteOrders(h, { files: () => ({ "J-1": file }),
    tools: (await loadTools())!, flow,
    makers: { "picture-judge": judge, [STEP]: make } });
  const records = memoryRecords();
  let t = Date.parse("2026-12-07T04:00:00Z");
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { websiteOrders: port },
    host: { ports: h.ports, run: h.capabilities.run } } as never;
  const row = JOBS.find((j) => j.id === "website-order")!;
  const tick = () => orderJobs(e, row, CLIENT,
    new Date(t += 86_400_000).toISOString(), "Asia/Dubai");
  const order = () => JSON.parse(fs.readFileSync(file, "utf8"));
  const rows = () => (order().approvals ?? [])
    .filter((r: { kind: string }) => r.kind === "held");
  /** After the order started: the client reopens the chat, sends their
   * photo and confirms again. */
  const sendPhoto = async () => {
    okay(await chat.reopen(CLIENT, "here is a photo of our shop"));
    okay(await chat.upload(CLIENT, [{ name: "shop.png",
      bytes: new TextEncoder().encode("the shop") }]));
    await signed(h, chat);
  };
  return { n, tick, order, rows, sendPhoto };
}

describe("a late photo frees a held picture step", () => {
  it("is taken by the running order, with nothing bought", async () => {
    const w = await world();
    for (let i = 0; i < 4; i += 1) await w.tick();
    expect(w.rows().length).toBeGreaterThan(0);
    expect(w.n.makes).toBe(1);
    const asks = w.n.asks;
    await w.tick();
    expect(w.n.asks).toBe(asks);
    await w.sendPhoto();
    for (let i = 0; i < 4; i += 1) await w.tick();
    expect(w.order().signed).toContain(STEP);
    expect(w.order().records.some((r: { client?: boolean }) => r.client))
      .toBe(true);
    expect(w.rows()).toEqual([]);
    expect(w.n.makes).toBe(1);
  }, 120_000);
});
