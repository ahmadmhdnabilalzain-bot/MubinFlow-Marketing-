// Builds a made-up client's kit into a folder: `pnpm proof <dir>`.
import { buildBusinessKit, writeBusinessKit } from "../src/index";
import { identity, rawSheet } from "../tests/fixtures";

const dir = process.argv[2];
if (!dir) throw new Error("usage: proof <folder>");
const kit = await buildBusinessKit({ identity, sheet: rawSheet });
writeBusinessKit(kit, dir);
console.log(`${kit.files.length} files, ${kit.checks.length} checks, ` +
  `${kit.held.length} held facts, ${kit.arabic.length} Arabic lines`);
