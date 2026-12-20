// LEDGER 4qt: queued client messages are handed to a channel once.
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import {
  marketingFolderChannel, marketingFollowUpTick, marketingMemoryChannel,
  marketingRaiseNoHost, marketingSendQueued,
} from "../../src/marketing";
import { C, world } from "./zip-kit";

const mail = async () => "owner@rimal.example";

it("4qt: the tick files the system and the channel gets each message "
  + "once", async () => {
  const w = await world(20);
  await w.store.transaction(C, (tx) => marketingRaiseNoHost(tx, C, w.job,
    w.now()));
  w.jump(31 * 86_400_000);
  await marketingFollowUpTick(w.env, C);
  const ch = marketingMemoryChannel();
  const a = await marketingSendQueued(w.env, C, ch, mail);
  const b = await marketingSendQueued(w.env, C, ch, mail);
  expect(a.ok && a.sent).toHaveLength(1);
  expect(b.ok && b.sent).toEqual([]);
  expect(ch.sent).toHaveLength(1);
  const ev = await w.store.list(C, "job-history");
  const by = ev.ok ? ev.records.filter((e) => e.record.kind
    === "follow-up").map((e) => e.record.by) : [];
  expect(by.length).toBe(2);
  expect(by.every((x) => x.kind === "system")).toBe(true);
});

it("4qt: a failing channel leaves the message queued for the next "
  + "run", async () => {
  const w = await world(20);
  await w.store.transaction(C, (tx) => marketingRaiseNoHost(tx, C, w.job,
    w.now()));
  w.jump(31 * 86_400_000);
  await marketingFollowUpTick(w.env, C);
  let down = true;
  const ch = marketingMemoryChannel(() => down ? "mail is down" : null);
  const a = await marketingSendQueued(w.env, C, ch, mail);
  expect(a.ok && a.held).toHaveLength(1);
  down = false;
  const b = await marketingSendQueued(w.env, C, ch, mail);
  expect(b.ok && b.sent).toHaveLength(1);
});

it("4qt: the development transport writes one file for each message "
  + "and never sends", async () => {
  const w = await world(20);
  await w.store.transaction(C, (tx) => marketingRaiseNoHost(tx, C, w.job,
    w.now()));
  w.jump(31 * 86_400_000);
  await marketingFollowUpTick(w.env, C);
  const dir = mkdtempSync(path.join(tmpdir(), "outbox-"));
  const ch = marketingFolderChannel(dir);
  await marketingSendQueued(w.env, C, ch, mail);
  const files = readdirSync(dir);
  expect(files).toHaveLength(1);
  expect(readFileSync(path.join(dir, files[0]!), "utf8"))
    .toMatch(/^To: owner@rimal\.example/);
});
