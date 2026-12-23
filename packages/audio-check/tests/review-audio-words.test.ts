// An everyday word that names a built-in of every object is a word, not
// a number.
import { describe, expect, it } from "vitest";
import { normalise } from "../src";

describe("read-back words", () => {
  it("leaves a word such as constructor as it is", () => {
    expect(normalise("Ask the constructor", "en"))
      .toEqual(["ask", "the", "constructor"]);
    expect(normalise("twenty constructor", "en"))
      .toEqual(["20", "constructor"]);
  });
});
