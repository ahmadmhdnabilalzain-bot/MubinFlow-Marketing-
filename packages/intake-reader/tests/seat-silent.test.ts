import { describe, expect, it } from "vitest";
import {
  accountFault, noAnswer,
} from "../../../tools/lib/seat-silence.mjs";
import { DoorRefusal } from "../../../tools/lib/model-door.mjs";
import { UsageRefusal } from "../../../tools/lib/usage.mjs";
import { createIntakeReader } from "../src/reader";
import type { See } from "../src/types";
import { pdfOf, pngOf } from "./kit";

const failing = (e: Error): See => async () => { throw e; };
const read = (see: See, bytes: Uint8Array, extension: string) =>
  createIntakeReader({ see }).reader({ client: "demo", bytes, extension,
    purpose: "other" });

describe("a seat that gives no answer to the reader", () => {
  it("is not an unreadable file: silence and a refused key are thrown",
    async () => {
      for (const e of [noAnswer("quiet"), accountFault("refused")]) {
        await expect(read(failing(e), pngOf(), "png")).rejects.toBe(e);
      }
    });
  it("any other failure keeps today's words", async () => {
    expect(await read(failing(new Error("broke")), pngOf(), "png"))
      .toEqual({ ok: false, reason: "image-only" });
  });
  it("a paper whose text is taken still waits for its fields",
    async () => {
      const pdf = await pdfOf([["Dune Cafe serves coffee in Dubai."]]);
      await expect(read(failing(noAnswer("quiet")), pdf, "pdf"))
        .rejects.toThrow("quiet");
    });
});

describe("our own door refuses the reader's call", () => {
  it("is thrown on too: the file waits", async () => {
    for (const e of [new UsageRefusal("over the cap"),
      new DoorRefusal("no pool")]) {
      await expect(read(failing(e), pngOf(), "png")).rejects.toBe(e);
    }
  });
});
