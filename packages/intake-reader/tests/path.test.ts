// The real intake path with the real reader: a picture licence and a
// long text profile attached together, read, screened, sorted (the
// model that sorts is scripted to accept), and returned by
// `intake_read` in parts, with the fields each paper states.
import { describe, expect, it } from "vitest";
import {
  marketingIntake, marketingScriptedSorter,
} from "@payroll/marketing/marketing";
import { OWNER } from "../../marketing/tests/marketing/services/kit";
import {
  ask, t9Rig,
} from "../../marketing/tests/marketing/services/t9-kit";
import { createIntakeReader } from "../src/reader";
import { answerFor, pngOf, scripted } from "./kit";

const LICENCE = ["Trade Licence", "Licence No: CN-778899",
  "Activities: Bakery", "[unreadable]"];
const PROFILE = Array.from({ length: 150 }, (_, i) =>
  `We bake bread number ${i} and deliver it across Sharjah.`).join("\n");

describe("the real path, with the real reader", () => {
  it("reads, screens, sorts and returns papers in parts", async () => {
    const m = scripted((r) => answerFor(r, { 1: LICENCE },
      [{ field: "number", value: "CN-778899", page: 1 },
        { field: "activity", value: "Bakery", page: 1 },
        { field: "number", value: "NOT-ON-THE-PAGE", page: 1 }]));
    const { reader } = createIntakeReader({ see: m.see });
    const sorter = marketingScriptedSorter();
    let screened = 0;
    const r = await t9Rig();
    const svc = marketingIntake(r.ports, { reader, sorter,
      screen: async () => { screened += 1; return true; } });
    const session = (r.host.test.identity.signIn(OWNER, r.client) as any)
      .session as string;
    const put = async (purpose: string, bytes: Uint8Array, ext: string) =>
      ((await r.ports.files.put(r.client, { purpose: purpose as never,
        bytes, extension: ext })) as any).ref as string;
    const a: any = await svc.attach({ session, client: r.client, files: [
      { purpose: "licence", ref: await put("licence", pngOf(), "png") },
      { purpose: "profile", ref: await put("profile",
        new TextEncoder().encode(PROFILE), "txt") }] });
    expect(a.ok, a.message).toBe(true);
    expect(a.files.map((f: any) => f.status)).toEqual(
      ["stored", "stored"]);
    expect(screened).toBeGreaterThan(1);
    const { host } = await r.run("client-onboarding", "client-brief",
      null);
    const list = ask(await host.call("intake_read", { part: "files" }));
    const [lic, prof] = list.output.intake.files;
    expect(lic.fields).toEqual([
      { field: "number", value: "CN-778899", page: 1, basis: "given by "
        + "the client, not checked" },
      { field: "activity", value: "Bakery", page: 1, basis: "given by "
        + "the client, not checked" }]);
    expect(prof.parts).toBeGreaterThan(2);
    let all = "";
    for (let n = 1; n <= prof.parts; n += 1) {
      const p = ask(await host.call("intake_read", { part: "files",
        file: prof.name, n }));
      all += `${all ? "\n" : ""}${p.output.paper.text}`;
    }
    expect(all).toBe(PROFILE);
    const one = ask(await host.call("intake_read", { part: "files",
      file: lic.name, n: 1 }));
    expect(one.output.paper.text).toContain("[unreadable]");
  });
});
