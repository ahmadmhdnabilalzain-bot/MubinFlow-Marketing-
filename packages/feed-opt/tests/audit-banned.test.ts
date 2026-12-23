// An Arabic word is banned with its article and joined prefixes too,
// and one product with bad facts does not end the run.
import { describe, expect, it } from "vitest";
import { bannedIn } from "../src/banned";
import { recordedPort, rewriteFeed } from "../src";
import products from "./fixtures/products.json";
import answers from "./fixtures/answers.json";

describe("Arabic claims", () => {
  it.each(["الضمان لسنة", "بضمان المصنع", "وعلاج للبشرة",
    "أفضل سرير", "بالخصم الكبير", "للعلاج"])("is caught: %s", (t) => {
    expect(bannedIn(t, "ar", [])).not.toHaveLength(0);
  });
  it("does not catch a word that only contains the letters", () => {
    expect(bannedIn("رمضان كريم", "ar", [])).toHaveLength(0);
  });
});

describe("a product with bad facts", () => {
  it("is rejected and the others still run", async () => {
    const r = await rewriteFeed([{ id: "bad" } as never, products[0]!],
      recordedPort(answers), { lint: () => [], channels: ["google"] });
    expect(r.accepted).toHaveLength(1);
    expect(r.rejected[0]).toMatchObject({ productId: "bad" });
    expect(r.rejected[0]!.reasons[0]!.code).toBe("bad_facts");
  });
});
