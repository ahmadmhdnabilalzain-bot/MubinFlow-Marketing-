// A kind of document or a collection that leaves the contract must be
// named in stored-retired.ts, or a store that holds one does not open
// or is read wrong. kinds-ever.json lists every one there ever was:
// add to it, never take from it.
import { describe, expect, it } from "vitest";
import { MarketingArtifactId } from "@payroll/contract";
import { MARKETING_COLLECTION_NAMES }
  from "../../marketing/src/marketing/ports";
import { marketingCollectionRetired, marketingKindRetired }
  from "../../marketing/src/marketing/ports/stored-retired";
import ever from "./kinds-ever.json";

const unnamed = (all: string[], now: readonly string[],
  retired: (n: string) => boolean) =>
  all.filter((n) => !now.includes(n) && !retired(n));

const unlisted = (now: readonly string[], all: string[]) =>
  now.filter((n) => !all.includes(n));

describe("every kind there ever was", () => {
  it("is in the contract or named as retired", () => {
    expect(unnamed(ever.kinds, MarketingArtifactId.options,
      marketingKindRetired)).toEqual([]);
    expect(unnamed(ever.collections, MARKETING_COLLECTION_NAMES,
      marketingCollectionRetired)).toEqual([]);
  });

  it("is listed: a new one is added to kinds-ever.json", () => {
    expect(unlisted(MarketingArtifactId.options, ever.kinds))
      .toEqual([]);
    expect(unlisted(MARKETING_COLLECTION_NAMES, ever.collections))
      .toEqual([]);
  });

  it("fails by name when one is taken out unnamed", () => {
    expect(unnamed([...ever.kinds, "gone-kind"],
      MarketingArtifactId.options, marketingKindRetired))
      .toEqual(["gone-kind"]);
  });
});
