// The one way to the order's filed pictures: only those the client has
// not refused or left in doubt since, and whose look still allows them.
import type {
  MarketingConsent, MarketingPictureLook, MarketingWebMaterial,
} from "@payroll/contract";
import { marketingClientChats, type MarketingChats }
  from "./consent-chats";
import { marketingMayFrom } from "./consent-door";
import { marketingConsentSettle, marketingPrint }
  from "./consent-record";
import type { MarketingPorts, MarketingStore } from "../ports";

export type MarketingHeldMaterial =
  { record: MarketingWebMaterial; why: string };

/** Which filed pictures are held, from records already read. */
export function marketingMaterialHeld(all: readonly MarketingConsent[],
  chats: MarketingChats, material: readonly MarketingWebMaterial[],
  looks: ReadonlyMap<string, MarketingPictureLook>) {
  const usable: MarketingWebMaterial[] = [];
  const held: MarketingHeldMaterial[] = [];
  for (const record of material) {
    const look = looks.get(record.print ?? "");
    const may = marketingMayFrom(all, chats, { kind: "picture",
      subject: record.print ?? record.ref },
    { needsYes: false, standing: record.permission, since: record.date });
    const asked = all.find((r) => r.id === record.consent);
    const page = asked && all.filter((r) => r.kind === asked.kind
      && r.subject === asked.subject).at(-1);
    const why = !look ? "no look at these bytes is on file"
      : look.privateData || look.face || look.child
        ? "our look refuses it" : !may.ok ? may.why
        : page && page.answer !== "yes"
          ? `the client's answer is ${page.answer}` : "";
    if (why) held.push({ record, why });
    else usable.push(record);
  }
  return { usable, held };
}

export async function marketingUsableMaterial(store: MarketingStore,
  client: string): Promise<{ usable: MarketingWebMaterial[];
    held: MarketingHeldMaterial[] }> {
  const all = await marketingConsentSettle(store, client);
  const l = await store.list(client, "web-material");
  const looks = await store.list(client, "picture-look");
  if (!all || !l.ok || !looks.ok) {
    throw new Error("the order's pictures cannot be read with what the "
      + "client said of them");
  }
  return marketingMaterialHeld(all,
    await marketingClientChats(store, client),
    l.records.map((x) => x.record),
    new Map(looks.records.map((x) => [x.record.print, x.record])));
}

/** Of files the client handed over, those nothing refuses: no no and
 * no taking back of theirs, and no look that found a person in it. */
export async function marketingUploadsNotRefused<
  U extends { ref: string; at: string }>(
  p: { store: MarketingStore; files: MarketingPorts["files"] },
  client: string, uploads: readonly U[]): Promise<U[]> {
  const all = await marketingConsentSettle(p.store, client);
  if (!all) throw new Error("what the client said cannot be read");
  const chats = await marketingClientChats(p.store, client);
  const out: U[] = [];
  for (const u of uploads) {
    const file = await p.files.read(client, u.ref);
    if (!file.ok) throw new Error(`upload ${u.ref}: ${file.message}`);
    const print = marketingPrint(file.bytes);
    const look = await p.store.get(client, "picture-look", print);
    const bad = look.ok && (look.record.privateData || look.record.face
      || look.record.child);
    const may = marketingMayFrom(all, chats,
      { kind: "picture", subject: print },
      { needsYes: false, standing: "uploaded it", since: u.at });
    if (!bad && may.ok) out.push(u);
  }
  return out;
}
