// LEDGER 5dq: a contact filed as private is found by its last nine
// digits however it is parted, an e-mail however its marks are spelt;
// honest pages pass; no form hint of ours reads as a number.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingContactRefusal } from "@payroll/contract";

const ROOT = new URL("../../..", import.meta.url).pathname;
const known = ["055 987 6543", "04 111 2222", "owner@nakhla.example"];
const no = (text: string) => marketingContactRefusal([text],
  Object.assign([], { known }), [text]);
const inCode = (text: string) => marketingContactRefusal([],
  Object.assign([], { known }), [text]);

describe("a known private contact", () => {
  it.each(["055 • 987 • 6543", "055|987|6543", "055\n987\n6543",
    "055·987·6543", "055،987،6543", "559876543", "55-9876543",
    "0 5 5 9 8 7 6 5 4 3", "05 5987 6543", "055 987 65 43",
    "O55 987 6543", "055 98O 1 no O55-987-6543", "+971 (0)55-987-6543",
    "04 • 111 • 2222", "41112222", "owner(a)nakhla.example",
    "owner (at) nakhla dot example", "Owner At Nakhla.Example",
    "owner at nakhla dot example", "owner [a] nakhla [dot] example",
    "owner@nakhla .EXAMPLE"])("is refused written %j", (text) => {
    expect(inCode(text), text).toContain("did not call public");
  });
});

/** Words honest pages carry. */
const HONEST = ["AED 1,050,000", "12 posts for AED 4,500.00",
  "Open 09:00 to 18:00", "05/04/2026 10:30", "Since 1998",
  "Trade licence no. 1234567", "order 0012345678", "INV-2026-000123",
  "sizes 36 38 40 42", "4.9 stars from 1,204 reviews", "Version 2.4.1",
  "see you at the end", "Meet at the souk dot by dot", "100% cotton",
  "Call us at 4 pm", "Flight EK 203 at 08.45", "Floor 3 of 12",
  "1920 x 1080", "Room 12, 2nd floor", "0% fees for 12 months"];

describe("honest words", () => {
  it("are twenty", () => expect(HONEST).toHaveLength(20));
  it.each(HONEST)("pass: %s", (text) => expect(no(text)).toBeNull());
});

const HINT = new RegExp("for example|hint|placeholder|defaultValue|such as|"
  + "like |مثال|مثل", "i");

describe("every shipped form hint", () => {
  it("passes the door", () => {
    const bad = execSync("git ls-files 'packages/*/src/*'",
      { cwd: ROOT, maxBuffer: 1e8 }).toString().split("\n")
      .filter((f) => /\.(ts|tsx|mjs)$/.test(f))
      .flatMap((f) => fs.readFileSync(path.join(ROOT, f), "utf8")
        .split("\n").map((l, i, all) => ({ f, i, l,
          near: `${all[i - 1] ?? ""}${l}` }))
        .filter((x) => HINT.test(x.near) && !/^\s*(\/\/|\*|\/\*)/.test(x.l))
        .filter((x) => marketingContactRefusal(
          x.l.match(/(["'`])(?:(?!\1).)*\1/g) ?? [], []))
        .map((x) => `${x.f}:${x.i + 1}`));
    expect(bad).toEqual([]);
  });
});
