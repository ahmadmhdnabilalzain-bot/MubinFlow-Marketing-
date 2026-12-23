// The local model server answers each request with its own reply.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { PyServer } from "./lib/rerank-client.mjs";
import { queryOf } from "./lib/pool-retrieve.mjs";

const SERVER = `import json, sys, time
print(json.dumps({"ready": True}), flush=True)
for line in sys.stdin:
    req = json.loads(line)
    time.sleep(req.get("wait", 0))
    print(json.dumps({"n": req["n"]}), flush=True)
`;

test("a late reply is never taken for the next request's", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pyserver-"));
  const script = path.join(dir, "echo.py");
  fs.writeFileSync(script, SERVER);
  const s = new PyServer(script, { firstMs: 5000, nextMs: 400 });
  try {
    assert.equal((await s.call({ n: 1 })).n, 1);
    await assert.rejects(s.call({ n: 2, wait: 1 }), /timed out/);
    await new Promise((r) => setTimeout(r, 900));
    assert.equal((await s.call({ n: 3 })).n, 3);
  } finally { s.stop(); }
});

test("a task in Arabic alone still searches the Arabic guidance", () => {
  assert.deepEqual(queryOf("اكتب منشورا عن العرض").terms, ["arabic"]);
});

test("a task with English words is searched as before", () => {
  assert.ok(!queryOf("caption for عرض jewellery").terms.includes("arabic"));
});
