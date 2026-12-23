import { describe, expect, it } from "vitest";
import { parseSheet } from "../src/types";
import { rawSheet } from "./fixtures";

const sheet = (web: string) => () => parseSheet({ ...rawSheet, web });

describe("the web address of a data sheet", () => {
  it.each(["javascript:alert(1)", "data:text/html,x", "file:///etc/hosts"])(
    "cannot be a link that runs or reads: %s", (web) => {
      expect(sheet(web)).toThrow(/web/);
    });

  it.each(["https://www.example.ae", "http://example.ae/ar"])(
    "may be an ordinary page: %s", (web) => {
      expect(sheet(web)).not.toThrow();
    });
});
