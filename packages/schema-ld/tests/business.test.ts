import { describe, expect, it } from "vitest";
import {
  businessNode, factFaults, hourBlocks, productNode, serviceNode,
  validate, type BusinessFacts,
} from "../src/index.ts";

const AT = { lang: "en" as const, base: "https://shop.example/" };
const words = { en: "Al Quoz", ar: "Al Quoz" };
const good: BusinessFacts = {
  place: { emirate: "dubai", area: words, phone: "+971 4 123 4567",
    open: { "1": [{ from: "09:00", to: "18:00" }],
      "2": [{ from: "09:00", to: "18:00" }],
      "0": [{ from: "10:00", to: "14:00" }] } },
  service: { en: "Consultation", ar: "Consultation" },
  products: [{ id: "mug", name: words, priceFils: 4550, stock: 0 }],
};

describe("filed business facts", () => {
  it("says the place, hours, service and product that were filed", () => {
    expect(factFaults(good)).toEqual([]);
    const nodes = [businessNode("Shop", good.place!, AT, AT.base),
      serviceNode(good.service!, "We advise.", AT,
        { "@id": `${AT.base}#business` }),
      productNode(good.products![0]!, AT, "Shop")];
    expect(validate({ "@graph": nodes }).findings.filter((f) =>
      f.level !== "recommended")).toEqual([]);
    const text = JSON.stringify(nodes);
    expect(text).toContain('"addressRegion":"Dubai"');
    expect(text).toContain('"price":"45.50"');
    expect(text).toContain("https://schema.org/OutOfStock");
  });

  it("joins the days that keep the same hours", () => {
    expect(hourBlocks(good.place!.open!)).toEqual([
      { days: ["Monday", "Tuesday"], opens: "09:00", closes: "18:00" },
      { days: ["Sunday"], opens: "10:00", closes: "14:00" }]);
  });

  it("names each wrong or empty filed field", () => {
    const bad: BusinessFacts = {
      place: { emirate: "doha", phone: "04 123", area: { en: " ", ar: "x" },
        open: { "1": [{ from: "18:00", to: "09:00" }] } },
      service: { en: "A", ar: "" },
      products: [{ id: "", name: words, priceFils: 0, stock: -1 }],
    };
    const said = factFaults(bad).join("; ");
    for (const at of ["place.emirate", "place.phone", "place.area",
      "place.open.1", "service", "products[0].id", "products[0].price",
      "products[0].stock"]) expect(said).toContain(at);
  });
});
