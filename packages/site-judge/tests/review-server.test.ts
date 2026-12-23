import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { serve } from "../src/server";

describe("review-server: an address that cannot be read", () => {
  it("is answered not found, and serving goes on", async () => {
    const dir = await mkdtemp(join(tmpdir(), "judge-"));
    await mkdir(join(dir, "site"));
    await mkdir(join(dir, "site-private"));
    await writeFile(join(dir, "site", "index.html"), "ok");
    await writeFile(join(dir, "site-private", "x.txt"), "no");
    const s = await serve(join(dir, "site"));
    const bad = await fetch(`${s.url}%zz`);
    expect(bad.status).toBe(404);
    const out = await fetch(`${s.url}..%2fsite-private/x.txt`);
    expect(out.status).toBe(404);
    expect(await (await fetch(s.url)).text()).toBe("ok");
    await s.close();
  });
});
