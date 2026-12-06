// A long paper is kept whole in Files, in parts the onboarding agent
// asks for one at a time; each part is screened and sorted first; the
// fields the reader found sit on the intake record.
import { describe, expect, it } from "vitest";
import {
  marketingIntake, marketingScriptedSorter, type MarketingIntakeOptions,
} from "../../../src/marketing";
import { OWNER } from "./kit";
import { ask, t9Rig } from "./t9-kit";

const LONG = Array.from({ length: 120 }, (_, i) =>
  `Service ${i}: we bake and sell bread number ${i} in Sharjah.`)
  .join("\n");

const fieldsReader: MarketingIntakeOptions["reader"] = async (i) => {
  const t = new TextDecoder().decode(i.bytes);
  if (t === "BIG") return { ok: false, reason: "too-large" };
  return { ok: true, text: t, fields: [
    { field: "activity", value: "Bakery", page: 1 },
    { field: "number", value: "CN-1", page: 1 }] };
};

async function setup(more: Partial<MarketingIntakeOptions> = {}) {
  const r = await t9Rig();
  const svc = marketingIntake(r.ports, { reader: fieldsReader,
    sorter: marketingScriptedSorter((s) => /^Service 7:/.test(s)
      ? "claim" : "fact"), screen: async () => true, ...more });
  const sess = (r.host.test.identity.signIn(OWNER, r.client) as any)
    .session as string;
  const put = async (text: string) => ((await r.ports.files.put(r.client,
    { purpose: "profile", bytes: new TextEncoder().encode(text),
      extension: "txt" })) as any).ref as string;
  const attach = async (text: string) => svc.attach({ session: sess,
    client: r.client, files: [{ purpose: "profile", ref:
      await put(text) }] }) as Promise<any>;
  const read = async (input: object) => {
    const { host } = await r.run("client-onboarding", "client-brief", null);
    return ask(await host.call("intake_read", input));
  };
  return { r, svc, attach, read };
}

describe("a long paper reaches the agent whole, in parts", () => {
  it("keeps every part, screened and sorted, and the fields", async () => {
    const { r, attach, read } = await setup();
    const a = await attach(LONG);
    expect(a.ok, a.message).toBe(true);
    expect(a.files[0].cut).toBe(false);
    const rec: any = ((await r.ports.store.get(r.client, "intake",
      r.client)) as any).record;
    expect(rec.reads).toHaveLength(1);
    expect(rec.reads[0].parts.length).toBeGreaterThan(1);
    expect(rec.reads[0].fields[0]).toEqual({ field: "activity",
      value: "Bakery", page: 1, basis: "given by the client, not checked" });
    const list = await read({ part: "files" });
    const f = list.output.intake.files[0];
    expect(f.parts).toBe(rec.reads[0].parts.length);
    expect(f.textData.length).toBeLessThanOrEqual(2000);
    expect(f.fields).toHaveLength(2);
    let all = "";
    for (let n = 1; n <= f.parts; n += 1) {
      const p = await read({ part: "files", file: f.name, n });
      expect(p.ok, p.message).toBe(true);
      expect(p.output.asData).toBe(true);
      all += `${all ? "\n" : ""}${p.output.paper.text}`;
      if (n === 1) expect(p.output.paper.claims).toEqual([
        "Service 7: we bake and sell bread number 7 in Sharjah."]);
    }
    expect(all).toBe(LONG);
  });
  it("holds every part when the sorter is down, and says so", async () => {
    const down = marketingScriptedSorter(); down.down = true;
    const { attach, read } = await setup({ sorter: down });
    await attach(LONG);
    const list = await read({ part: "files" });
    const f = list.output.intake.files[0];
    expect(f.heldParts).toHaveLength(f.parts);
    const p = await read({ part: "files", file: f.name, n: 1 });
    expect(p.output.paper.held).toBe(true);
    expect(p.output.notice).toMatch(/unproven claim/);
  });
  it("refuses a part that is not there, or a paper not kept", async () => {
    const { attach, read } = await setup();
    await attach(LONG);
    const name = (await read({ part: "files" })).output.intake.files[0]
      .name;
    expect((await read({ part: "files", file: name, n: 99 })).message)
      .toMatch(/^bad-input/);
    expect((await read({ file: "nothing.txt", n: 1 })).message)
      .toMatch(/^no-such-document/);
    expect((await read({ file: name })).message).toMatch(/^bad-input/);
  });
  it("takes card numbers out of every part", async () => {
    const { attach, read } = await setup();
    await attach(`${LONG}\nPay to 4111 1111 1111 1111 now.\n${LONG}`);
    const list = await read({ part: "files" });
    const f = list.output.intake.files[0];
    for (let n = 1; n <= f.parts; n += 1) {
      const p = await read({ part: "files", file: f.name, n });
      expect(JSON.stringify(p)).not.toMatch(/4111/);
    }
  });
  it("says too large when the reader says so", async () => {
    const { attach } = await setup();
    const a = await attach("BIG");
    expect(a.files[0].reason).toBe("too-large");
    expect(a.files[0].message).toMatch(/larger than we can read/);
  });
});
