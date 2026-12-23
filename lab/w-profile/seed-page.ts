// An invented client's profile for the page's own walk: two products, a
// document, a page, a changed line and a line waiting for their yes.
import {
  marketingDossierAdd, marketingDossierChange, marketingDossierDocument,
} from "../../packages/contract/src/marketing-dossier-ops";
import {
  marketingEmptyDossier,
} from "../../packages/contract/src/marketing-dossier";

const AT = "2026-12-22T10:00:00.000Z";
const chat = { kind: "chat" as const, ref: "your first chat" };
const doc = (id: string, name: string, kind: "file" | "link",
  more: object) => ({ id, name, kind, ref: name, sha256: "0".repeat(64),
  at: AT, order: "o-1", service: "website", ...more });
const sheet = (facts: number, leftOut: string[]) => ({ at: AT,
  writer: "client-onboarding", checker: "account-manager", facts,
  added: 1, leftOut });

export function seeded(client: string) {
  let d = { ...marketingEmptyDossier(client),
    products: ["Office Breakfast", "Celebration Cakes"] };
  d = marketingDossierDocument(d, doc("doc-1", "Breakfast menu 2027.pdf",
    "file", { pages: 8, sheet: sheet(3, ["Staff phone numbers, page 7"]),
      unread: ["Page 6 was not read: the scan is too faint"] }));
  d = marketingDossierDocument(d, doc("doc-2",
    "https://kestrel-bakery.example.ae/cakes", "link",
    { sheet: sheet(1, []) }));
  const paper = (page: string) => ({ kind: "document" as const,
    ref: "doc-1", page });
  d = marketingDossierAdd(d, [
    { area: "business", say: "Kestrel Bakery, a family bakery in Sharjah.",
      source: chat },
    { area: "buyer", say: "Office managers who order for their team.",
      source: chat },
    { area: "difference", say: "Dough is mixed the night before and baked "
      + "before six.", source: chat },
    { area: "reach", say: "Companies within fifteen minutes of the shop.",
      source: chat },
    { area: "refusal", say: "Never show prices in a post.", source: chat },
    { area: "product", product: "Office Breakfast", say: "Trays for ten, "
      + "ordered by 4 pm and delivered by 8 am.", source: paper("2") },
    { area: "proof", product: "Office Breakfast", say: "Delivering to "
      + "offices since 2019.", source: paper("3") },
    { area: "product", product: "Celebration Cakes", say: "Cakes made to "
      + "order, with three days' notice.", source: { kind: "link",
      ref: "doc-2" } },
    { area: "wish", product: "Celebration Cakes", say: "Show the cake "
      + "whole, never sliced.", unconfirmed: true,
    source: { kind: "comment", ref: "your comment" } },
  ], AT).dossier;
  const old = d.facts.find((f) => f.area === "reach")!;
  return marketingDossierChange(d, old.id, "Companies within twenty "
    + "minutes of the shop.", AT) ?? d;
}
