// LEDGER 5dq: the client's own answers reach the writers that are not
// runner artifacts: the flow's model calls, the logo job, the ads
// maker, and the profile every other writer reads.
import fs from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { assemble, REPO } from "../../../tools/lib/model-door.mjs";
import { orderPorts } from "../../../tools/lib/logo-ports-order.mjs";
import { writeSignedBrief } from "../../../tools/lib/logo-run.mjs";
import { orderContext } from "../../../tools/lib/order-context.mjs";
import { adsMaker } from "../src/ads-maker";
import {
  orderAnswers, profileDoors, profiled, profileRecords,
} from "../src/client-profile";
import type { ProdHost } from "../src/build";

const SAID = "Call the shop on 04 123 4567, it is our public number";
const chat = { service: "website", status: "handed-over", order: "o1",
  floor: { publicPhone: { value: "04 123 4567", said: "0" } },
  turns: [{ from: "client", text: SAID }] };
const host = { time: { iso: () => "2026-12-25T10:00:00.000Z" },
  db: { query: async () => { throw new Error("the wrong store"); } },
  ports: { store: { get: async () => ({ ok: false }),
    list: async (_c: string, kind: string) => ({ ok: true,
      records: kind === "intake-chat" ? [{ record: chat }] : [] }) } },
} as unknown as ProdHost;
const env = { MARKETING_SERVICE_FOLDER:
  fs.mkdtempSync(path.join(tmpdir(), "answers-")) };
const tmp = () => fs.mkdtempSync(path.join(tmpdir(), "answers-"));

describe("the client's answers at each writer's door", () => {
  it("the order file and the flow's model calls", async () => {
    const root = tmp();
    writeSignedBrief(root, "o1", { business: "Demo" }, "Demo",
      "2026-12-25");
    const file = path.join(root, "o1", "order.json");
    await orderAnswers(host, "c1", file);
    const ask = (blind: boolean) => assemble("copywriter", REPO,
      { service: "website", step: "website-build", order: "o1",
        jobsRoot: root, blind }).text;
    expect(ask(false)).toContain(SAID);
    expect(ask(true)).not.toContain(SAID);
    expect(orderContext(JSON.parse(fs.readFileSync(file, "utf8"))))
      .toContain(SAID);
  }, 60_000);

  it("the profile every other writer reads", async () => {
    const brief = await profiled(profileRecords(host, env),
      host.ports.store, "c1", { languages: ["en"] });
    expect(JSON.stringify(brief)).toContain(SAID);
    expect(await profileDoors(host, env).block("c1")).toContain(SAID);
  });

  it("the ads writer's task", async () => {
    let task = "";
    const make = adsMaker({ ask: async (a) => { task = a.task;
      return "{}"; },
      form: async () => ({ client: "c1", goal: "visits", emirates:
        ["dubai"], languages: ["english"], accounts: {} }) as never,
      brief: async () => profiled(profileRecords(host, env),
        host.ports.store, "c1", { business: "Demo", sector: "bakery",
          goals: "visits", tone: "warm" }) });
    await expect(make("c1", "o1",
      { platforms: [{ platform: "youtube" }] } as never)).rejects.toThrow();
    expect(task).toContain(SAID);
  });

  it("the logo job's brief", () => {
    const dir = tmp();
    orderPorts({ dir, job: "o1", brief: { names: "Demo",
      clientAnswers: SAID }, sheet: { tradeName: { en: "Demo" },
      about: { en: "x" } }, signed: { text: "the brief", name: "x",
      said: "yes", by: "account-manager", date: "2026-12-25" } });
    expect(assemble("logo-designer", REPO, { order: "o1",
      jobsRoot: path.join(dir, "job"), service: "logo-identity",
      step: "logo" }).text).toContain(SAID);
  }, 60_000);
});
