// The boot failed: the log goes to the holder of the token, and nothing
// else is served, until the machine ends.
import { createServer } from 'node:http';
import fs from 'node:fs';
import { allowed } from './serve.mjs';

createServer((req, res) => {
  if (!allowed(req.headers['x-token'], process.env.VISIT_TOKEN)) {
    return res.writeHead(403).end();
  }
  const log = fs.readFileSync('/visit-boot.log', 'utf8').slice(-3000);
  res.writeHead(200).end(JSON.stringify({ failed: log }));
}).listen(8080);
