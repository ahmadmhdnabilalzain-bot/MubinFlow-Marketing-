// A server that ended before it was ready leaves the next one its full
// load time.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { PyServer } from './lib/rerank-client.mjs';

const server = (flag) => `import json, os, sys, time
if not os.path.exists(${JSON.stringify(flag)}):
    open(${JSON.stringify(flag)}, "w").close()
    sys.exit(1)
time.sleep(1)
print(json.dumps({"ready": True}), flush=True)
for line in sys.stdin:
    print(json.dumps({"n": json.loads(line)["n"]}), flush=True)
`;

test('a restarted server is given the loading time again', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pyserver-'));
  const script = path.join(dir, 'once.py');
  fs.writeFileSync(script, server(path.join(dir, 'started')));
  const s = new PyServer(script, { firstMs: 8000, nextMs: 300 });
  try {
    await assert.rejects(s.call({ n: 1 }), /ended/);
    assert.equal((await s.call({ n: 2 })).n, 2);
  } finally { s.stop(); }
});
