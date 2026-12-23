import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scan, summary } from './dialect-markers.mjs';

test('Gulf "wuddi" and "wadda" do not block the copy', () => {
  for (const s of ['ودي أشوف العرض', 'وده يجرب']) {
    const found = scan(s);
    assert.equal(summary(found).blocked, false, s);
    assert.equal(found[0].severity, 'warn', s);
  }
});

test('the plain Egyptian words still block', () => {
  for (const s of ['دي حاجة', 'والله ده', 'ودلوقتي']) {
    assert.equal(summary(scan(s)).blocked, true, s);
  }
});
