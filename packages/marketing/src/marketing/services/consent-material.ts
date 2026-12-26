// The one way to the order's filed pictures: only those the client has
// not refused or left in doubt since, and whose look still allows them.
import type { MarketingWebMaterial } from "@payroll/contract";
import { marketingClientChats } from "./consent-chats";
import { marketingMayFrom } from "./consent-door";
import { marketingConsentSettle } from "./consent-record";
import type { MarketingStore } from "../ports";

export type MarketingHeldMaterial =
  { record: MarketingWebMaterial; why: string };

export async function marketingUsableMaterial(store: MarketingStore,
  client: string): Promise<{ usable: MarketingWebMaterial[];
    held: MarketingHeldMaterial[] }> {
  const all = await marketingConsentSettle(store, client);
  const l = await store.list(client, "web-material");
  if (!all || !l.ok) throw new Error("the order's pictures cannot be "
    + "read with what the client said of them");
  const chats = await marketingClientChats(store, client);
  const usable: MarketingWebMaterial[] = [];
  const held: MarketingHeldMaterial[] = [];
  for (const { record } of l.records) {
    const look = record.print === undefined ? undefined
      : await store.get(client, "picture-look", record.print);
    const may = marketingMayFrom(all, chats, { kind: "picture",
      subject: record.print ?? record.ref },
    { needsYes: false, standing: record.permission, since: record.date });
    const asked = all.find((r) => r.id === record.consent);
    const page = asked && all.filter((r) => r.kind === asked.kind
      && r.subject === asked.subject).at(-1);
    const why = !look?.ok ? "no look at these bytes is on file"
      : look.record.privateData || look.record.face || look.record.child
        ? "our look refuses it" : !may.ok ? may.why
        : page && page.answer !== "yes"
          ? `the client's answer is ${page.answer}` : "";
    if (why) held.push({ record, why });
    else usable.push(record);
  }
  return { usable, held };
}
