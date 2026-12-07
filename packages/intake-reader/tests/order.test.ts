import { expect, it } from "vitest";
import { orderItems } from "../src/order";

it("orders lines top down, Arabic right to left, English left to right",
  () => {
    const item = (str: string, x: number, y: number) =>
      ({ str, x, y, w: 10 });
    expect(orderItems([
      item("رخصة", 300, 100), item("تجارية", 200, 100),
      item("Trade", 10, 150), item("Licence", 60, 150)]))
      .toEqual(["Trade Licence", "رخصة تجارية"]);
  });
