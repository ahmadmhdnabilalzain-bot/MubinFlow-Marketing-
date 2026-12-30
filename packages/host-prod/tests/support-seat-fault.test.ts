// The support seat through the real command and the real door, with only
// the `claude` program stood in: no answer and a refused key are thrown on
// as what they are, never an answer that counts a try.
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync }
  from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { claudeSeatDrafter } from "@payroll/marketing-worker-service";
import { SERVER_UNSET } from "./seat-stand-in";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const box = mkdtempSync(path.join(tmpdir(), "seat-fault-"));
const kept = { ...process.env };
const claude = (body: string) => writeFileSync(
  path.join(box, "bin", "claude"), `#!/usr/bin/env node\n${body}\n`);

beforeAll(() => {
  mkdirSync(path.join(box, "bin"));
  claude("");
  chmodSync(path.join(box, "bin", "claude"), 0o755);
  for (const k of SERVER_UNSET) delete process.env[k];
  Object.assign(process.env, { MF_JOBS_ROOT: path.join(box, "jobs"),
    PATH: `${path.join(box, "bin")}${path.delimiter}${process.env.PATH}` });
});
afterAll(() => {
  process.env = kept;
  rmSync(box, { recursive: true, force: true });
});

const store = { list: async () => ({ ok: true, records: [] }) } as never;
const draft = () => claudeSeatDrafter(ROOT, path.join(box, "jobs"), store)(
  { seat: "account-manager", round: 1, client: "C-0001", matter: "delivery",
    topic: "other", lang: "en", email: "a@b.ae", message: "Where is it?" });
const refusal = JSON.stringify({ type: "result", is_error: true,
  api_error_status: 401, result: "invalid key" });

describe("a support seat", () => {
  it("that says nothing is silence", async () => {
    claude("process.exit(1);");
    await expect(draft()).rejects.toMatchObject({ noAnswer: true });
  }, 60_000);

  it("whose key is refused is ours", async () => {
    claude(`console.log(${JSON.stringify(refusal)}); process.exit(1);`);
    await expect(draft()).rejects.toMatchObject({ account: true });
  }, 60_000);

  it("that fails some other way is a failed answer", async () => {
    claude("console.log('broken'); process.exit(1);");
    await expect(draft()).resolves.toMatchObject({ ok: false });
  }, 60_000);
});
