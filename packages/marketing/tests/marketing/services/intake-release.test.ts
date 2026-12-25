// The release gate at run time: a paying client cannot start an intake
// while no passing practice round stands; the owner's own orders and
// practice clients are let through by kind.
import { describe, expect, it, vi } from "vitest";
import {
  marketingIntakeChat, marketingIntakeRelease, type MarketingOrderKind,
} from "../../../src/marketing";
import { t9Rig } from "./t9-kit";
import { CLIENT, scriptedWith, verdicts, YES } from "./intake-chat-kit";

async function start(kind: MarketingOrderKind,
  problems: () => Promise<string[]>) {
  const r = await t9Rig({});
  const s = scriptedWith(false, () => ({ say: "Hello." }));
  const chat = marketingIntakeChat({ ports: r.ports, agent: s.agent,
    reviewer: verdicts(YES).reviewer,
    release: marketingIntakeRelease({ kindOf: () => kind, problems }) });
  const out = await chat.start({ client: CLIENT, order: "o1",
    service: "website" });
  return { out, chat, asked: s.seen.length };
}

const none = async () => ["no round has been run"];

describe("the release gate of the intake", () => {
  it("refuses a paying client while no round has passed", async () => {
    const g = await start("paying", none);
    expect(g.out).toMatchObject({ ok: false, code: "not-released" });
    expect(g.asked).toBe(0);
    expect(await g.chat.state(CLIENT)).toMatchObject({ ok: false });
  });

  it("lets a paying client in once the round has passed", async () => {
    const g = await start("paying", async () => []);
    expect(g.out.ok).toBe(true);
  });

  it.each(["owner", "practice"] as const)("lets the %s kind through",
    async (kind) => {
      expect((await start(kind, none)).out.ok).toBe(true);
    });

  it("stays shut when the check itself fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const g = await start("paying", async () => {
      throw new Error("unreadable round");
    });
    expect(g.out).toMatchObject({ ok: false, code: "not-released" });
    expect(String(log.mock.calls[0]?.[0])).toContain("unreadable round");
    log.mockRestore();
  });
});
