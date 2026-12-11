// pnpm --filter ./packages/arabic-check check <input> --out dir
//   <input>: a page URL on 127.0.0.1, an .html file, a .json spec,
//   a .png (needs --expect), or a .txt file (needs --font).
import { existsSync, readFileSync } from "node:fs";
import { runCheck, type CheckInput } from "./check";
import { closeOcr } from "./ocr";
import { writeReport } from "./report";
import type { DigitSet } from "./types";

function flag(a: string[], name: string): string | undefined {
  const i = a.indexOf(name);
  return i >= 0 ? a[i + 1] : undefined;
}

function fromArgs(a: string[]): CheckInput {
  const input = a[0] ?? "";
  const base: CheckInput = {};
  const digits = flag(a, "--digits") as DigitSet | undefined;
  if (digits) base.digits = digits;
  const sizes = flag(a, "--sizes");
  if (sizes) base.sizes = sizes.split(",").map(Number);
  const max = flag(a, "--max-blocks");
  if (max) base.pageOptions = { maxBlocks: Number(max) };
  const font = flag(a, "--font");
  if (font) base.font = font;
  if (/^https?:|^file:/.test(input)) return { ...base, page: { url: input } };
  if (input.endsWith(".html")) return { ...base, page: { file: input } };
  if (input.endsWith(".json")) {
    return { ...base, ...JSON.parse(readFileSync(input, "utf8")) };
  }
  if (input.endsWith(".png")) {
    const expect = flag(a, "--expect") ?? "";
    return { ...base, png: readFileSync(input), expected: expect };
  }
  if (!existsSync(input)) throw new Error(`no such input: ${input}`);
  return { ...base, text: readFileSync(input, "utf8") };
}

const args = process.argv.slice(2);
const out = flag(args, "--out") ?? "arabic-check-out";
try {
  const { result, crops } = await runCheck(fromArgs(args));
  writeReport(out, result, crops);
  console.log(`${result.verdict}: ${result.findings.length} finding(s); `
    + `report in ${out}`);
  process.exitCode = result.verdict === "passed" ? 0 : 1;
} finally {
  await closeOcr();
}
