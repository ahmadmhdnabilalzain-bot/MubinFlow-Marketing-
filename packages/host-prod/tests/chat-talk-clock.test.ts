// A client's question before any order, held: the host's own clock finds
// it, asks the silent seat on the talk's clock, puts one row on the
// Account Manager's list, and settles it when the seat speaks. Stand-ins
// only; nothing is paid.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { runnerSteps } from "../src/runner-steps";
import { chatSession } from "../../../tools/lib/gen-loop-chat.mjs";
import { config } from "../../../tools/lib/gen-loop-testkit.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { freshDb, hand, host } from "./kit";

const START = Date.UTC(2026, 11, 7, 9);
const MIN = 60_000;
const CLIENTS = Array.from({ length: 10 }, (_, i) => `client-${i}`);

afterEach(() => { vi.useRealTimers(); });

describe("a chat with no order", () => {
  it("is asked on the clock by the host, told once, and answered",
    async () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(START);
      const root = fs.mkdtempSync(path.join(os.tmpdir(), "no-order-"));
      let speaks = false;
      let asked = 0;
      const ask = async (a: { system?: string; task: string }) => {
        if (`${a.system}${a.task}`.includes('"settled"')) {
          asked += 1;
          return { costUsd: 0, text: speaks
            ? '{"settled":true,"words":"This may go out."}' : "" };
        }
        return { costUsd: 0, text: JSON.stringify({ adjustments: [{ what:
          "shorter", where: "all", rule: "support/bar" }] }) };
      };
      const chat = { ask, config: config(false) };
      const now = hand(START);
      const h = await host(await freshDb(), { now });
      // each client has records, and no order
      for (const c of CLIENTS) {
        await h.ports.store.create(c, "client-file", { client: c,
          number: `C-000${c.at(-1)}`, strict: false,
          createdAt: new Date(START).toISOString() } as never);
      }
      // one of the ten asks before any order; the seat says nothing
      const dir = path.join(root, "internal", "INT-intake-client-3");
      // the one sending road: the message run through the session again
      const got: string[] = [];
      const session = chatSession({ run: async (r: {
      first?: string; emit(e: unknown): void }) => {
        r.emit({ kind: "message", text: "السعر يظهر قبل الدفع." });
        return { reason: "finished", turns: 1, costMicros: 0, usage: {} };
      } }, { ...chat, services: ["support"] });
      const send = () => withUsage({ job: "INT-intake-client-3", dir,
        message: "m1" }, () => session.run({ first: "كم السعر؟",
        emit: (e: { text: string }) => got.push(e.text) }));
      await expect(send()).rejects.toThrow();
      const step = runnerSteps(h, { env: { MF_JOBS_ROOT: root }, chat })
        .find((s) => s.id === "chat-talks")!;
      const tick = async (m: number) => {
        vi.setSystemTime(START + m * MIN);
        now.set(START + m * MIN);
        return step.run() as Promise<{ open: number }>;
      };
      asked = 0;
      for (let m = 10; m <= 30 * 60; m += 10) {
        expect((await tick(m)).open).toBe(1);
      }
      // 10, 60, 360, then every 360 minutes: never every tick
      expect(asked).toBe(7);
      const alarms = async () => {
        const got = [];
        for (const c of CLIENTS) {
          const r = await h.ports.store.list(c, "alarm");
          if (r.ok) got.push(...r.records);
        }
        return got;
      };
      expect((await alarms()).length).toBe(1);
      // the row says whose it is: its folder
      expect(JSON.stringify(await alarms()))
        .toContain('"order":"INT-intake-client-3"');
      // a person switches the review hold on: said on the row, and told
      // to the Account Manager again every 6 hours, nobody asked
      const before = asked;
      chat.config = config(true);
      for (let m = 30 * 60; m <= 43 * 60; m += 60) await tick(m);
      expect(asked).toBe(before);
      // one row, saying how long it has been held
      const lasted = await alarms();
      expect(lasted.length).toBe(1);
      expect(JSON.stringify(lasted)).toMatch(/held \d+ hours/);
      // a row stored under the old name, hours and all, ends beside it
      const one = lasted[0]!.record as { client: string; subject: string;
        matter?: string };
      const { matter: _was, ...old } = one;
      await h.ports.store.create(one.client, "alarm", { ...old,
        subject: `${one.subject} held 3` } as never);
      await tick(43 * 60 + 30);
      const open = (await alarms()).filter((a) =>
        !(a.record as { closedAt?: string }).closedAt);
      expect(open.map((a) => (a.record as { subject: string }).subject))
        .toEqual([one.subject]);
      chat.config = config(false);
      speaks = true;
      await tick(48 * 60);
      // passed, and nothing sent by the clock: the row stays
      expect(got).toEqual([]);
      const rows = () => JSON.parse(fs.readFileSync(path.join(dir,
        "held.json"), "utf8")) as { why: string }[];
      expect(rows()[0]!.why).toMatch(/passed, not sent/);
      expect((await tick(48 * 60 + 10)).open).toBe(1);
      await send();
      expect(got).toEqual(["السعر يظهر قبل الدفع."]);
      expect((await tick(48 * 60 + 20)).open).toBe(0);
      expect(rows()).toEqual([]);
      expect((await alarms()).length).toBe(2);
    });
});
