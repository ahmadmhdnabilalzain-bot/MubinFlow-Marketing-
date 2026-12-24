// A website call must name its order (LEDGER 5af): a test of another
// thing gives it a made-up one, as a command-line caller does.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'test-order-')),
  'order.json');
fs.writeFileSync(file, JSON.stringify({ orderId: 'o-test',
  sector: 'software', signed: [] }));
process.env.MF_ORDER_FILE = file;
