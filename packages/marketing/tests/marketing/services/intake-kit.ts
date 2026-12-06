// What the intake tests share: a seeded host, three people signed in,
// a scripted reader (the file's bytes are its text), a small table.
import { MarketingClientProfile } from "@payroll/contract";
import {
  marketingIntake, type MarketingIntakeOptions, type MarketingMemoryHost,
} from "../../../src/marketing";
import { OPERATOR, OWNER, fx } from "./kit";
import { seededHost } from "../kit";

export const TABLE = fx("regulated-sectors", "x");
delete TABLE.client;
export const enc = (s: string) => new TextEncoder().encode(s);

/** The scripted reader: the bytes are the text; two words are tricks. */
export const reader: MarketingIntakeOptions["reader"] = async (i) => {
  const t = new TextDecoder().decode(i.bytes);
  if (t.startsWith("IMAGE-ONLY")) return { ok: false, reason: "image-only" };
  if (t.startsWith("UNSUPPORTED")) {
    return { ok: false, reason: "unsupported" };
  }
  if (t.startsWith("BOOM")) throw new Error("reader fell over");
  return { ok: true, text: t };
};

export async function rig(more: Partial<MarketingIntakeOptions> = {},
  table: object | null = TABLE) {
  const { host, client } = await seededHost();
  if (table) {
    const w: any = await host.ports.store.create(client,
      "regulated-sectors", table);
    if (!w.ok) throw new Error(w.message);
  }
  const options = { reader, ...more };
  const make = () => marketingIntake(host.ports, options);
  const sign = (who: object, c: string | null = client) =>
    (host.test.identity.signIn(who, c) as any).session as string;
  const put = async (text: string, purpose = "other", c = client,
    ext = "txt") => {
    const r: any = await host.ports.files.put(c, { purpose: purpose as any,
      bytes: enc(text), extension: ext });
    return r.ref as string;
  };
  const setRegulated = async (value: boolean, source = "client-stated") => {
    const p: any = await host.ports.store.get(client, "profile", client);
    await host.ports.store.replace(client, "profile", { ...p.record,
      regulated: { verdict: value ? "regulated" : "not-regulated", value,
        source, sectors: [], decidedAt: "2026-12-06T09:00:00Z" } },
    p.version);
  };
  const profile = async () => {
    const p: any = await host.ports.store.get(client, "profile", client);
    return MarketingClientProfile.parse(p.record);
  };
  const list = async (c: string, col: any) =>
    ((await host.ports.store.list(c, col)) as any).records
      .map((r: any) => r.record);
  const inbox = async (to: any) =>
    ((await host.ports.notify.list(client, to)) as any).items;
  return { host, client, intake: make(), make, sign, put, setRegulated,
    profile, list, inbox, owner: sign(OWNER), operator: sign(OPERATOR, null),
    ownerWho: { kind: "user", userId: OWNER.userId, role: OWNER.role } };
}
export type Rig = Awaited<ReturnType<typeof rig>>;
export type { MarketingMemoryHost };
