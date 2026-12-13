// The action classes the design names (host-access-flow.md s5) exist
// in the release policy with the cells it proposes.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (f: string) => JSON.parse(readFileSync(
  new URL(`../../../org/release-policy/${f}`, import.meta.url), "utf8"));
const web = [...read("web-developer.json").classes,
  ...read("account-manager.json").classes] as
  { id: string; kind: string; level0: string; level1: string;
    level2: string; person: string | null }[];
const cell = (id: string) => web.find((c) => c.id === id);

describe("release policy for host access", () => {
  it("shows the request alone at every level, as the account manager", () => {
    expect(cell("request-host-access")).toMatchObject({
      kind: "shown-to-client", level0: "alone", level1: "alone",
      level2: "alone" });
  });
  it("needs the client at level 0 only to read and back up", () => {
    expect(cell("read-and-back-up-client-host")).toMatchObject({
      level0: "person", level1: "alone", level2: "alone",
      person: "client" });
  });
  it("needs the client for DNS and mail records at every level", () => {
    expect(cell("change-dns-and-mail-records")).toMatchObject({
      kind: "live-change", level0: "person", level1: "person",
      level2: "person", person: "client" });
  });
  it("deletes stored access alone at every level", () => {
    expect(cell("delete-stored-host-access")).toMatchObject({
      kind: "protective", level0: "alone", level1: "alone",
      level2: "alone" });
  });
  it("never changes a domain's owner, contacts or transfer", () => {
    const n = read("never.json").never as { id: string; person: string }[];
    expect(n.find((x) => x.id
      === "change-domain-ownership-or-transfer"))
      .toMatchObject({ person: "client" });
  });
});
