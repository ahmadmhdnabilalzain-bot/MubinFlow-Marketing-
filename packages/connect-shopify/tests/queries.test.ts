import { parse } from "graphql";
import { describe, expect, it } from "vitest";
import * as q from "../src/queries";

const docs: Array<[string, string]> = [
  ["products", q.PRODUCTS(true)], ["products-tokenless", q.PRODUCTS(false)],
  ["product", q.PRODUCT(true)], ["collections", q.COLLECTIONS],
  ["collection", q.COLLECTION(true)], ["search", q.SEARCH(false)],
  ["cart-create", q.CART_CREATE], ["cart-add", q.CART_ADD],
  ["cart-update", q.CART_UPDATE], ["cart-remove", q.CART_REMOVE],
  ["cart-get", q.CART_GET], ["setup", q.SETUP]];

describe("the GraphQL we send", () => {
  it.each(docs)("%s is valid GraphQL with the market in context",
    (_n, text) => {
      const doc = parse(text);
      const op = doc.definitions.find((d) =>
        d.kind === "OperationDefinition") as any;
      expect(op.directives[0].name.value).toBe("inContext");
      const vars = op.variableDefinitions.map((v: any) =>
        v.variable.name.value);
      expect(vars).toContain("country");
      expect(vars).toContain("language");
    });
  it("asks for tags only when a token is held", () => {
    expect(q.PRODUCTS(true)).toContain("tags");
    expect(q.PRODUCTS(false)).not.toContain("tags");
  });
});
