import { test } from "node:test";
import assert from "node:assert/strict";
import { initMenu } from "../src/js/menu.js";
import { initCursor } from "../src/js/cursor.js";

const el = () => ({
  on: {}, attrs: {}, style: {}, hidden: true,
  classList: { add() {}, remove() {}, toggle() {} },
  addEventListener(n, f) { this.on[n] = f; },
  setAttribute(k, v) { this.attrs[k] = v; },
  getBoundingClientRect() { return {}; },
  focus() {},
});

test("a drawer reopened at once stays open", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const drawer = el(), open = el(), shut = el(), link = el();
  drawer.querySelector = (s) => (s === "a" ? link : shut);
  globalThis.document = { getElementById: () => drawer,
    querySelector: () => open };
  initMenu({ onLock() {} });
  open.on.click();
  shut.on.click();
  t.mock.timers.tick(100);
  open.on.click();
  t.mock.timers.tick(1000);
  assert.equal(drawer.hidden, false);
  shut.on.click();
  t.mock.timers.tick(600);
  assert.equal(drawer.hidden, true);
});

test("review-menu: closed twice then reopened stays open", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const drawer = el(), open = el(), shut = el(), link = el();
  drawer.querySelector = (s) => (s === "a" ? link : shut);
  globalThis.document = { getElementById: () => drawer,
    querySelector: () => open };
  initMenu({ onLock() {} });
  open.on.click();
  shut.on.click();
  t.mock.timers.tick(100);
  shut.on.click();
  open.on.click();
  t.mock.timers.tick(1000);
  assert.equal(drawer.hidden, false);
});

test("the cursor runs one frame loop after the tab is hidden", () => {
  let queue = [];
  const doc = el();
  doc.hidden = false;
  doc.querySelector = () => el();
  doc.querySelectorAll = () => [];
  doc.documentElement = el();
  globalThis.document = doc;
  globalThis.matchMedia = (q) => ({ matches: !q.includes("reduced") });
  globalThis.addEventListener = () => {};
  globalThis.requestAnimationFrame = (f) => queue.push(f);
  initCursor();
  const frame = () => {
    const due = queue;
    queue = [];
    due.forEach((f) => f(performance.now()));
  };
  for (let i = 0; i < 3; i++) {
    doc.hidden = true;
    doc.on.visibilitychange?.();
    doc.hidden = false;
    doc.on.visibilitychange?.();
    frame();
  }
  assert.equal(queue.length, 1);
});
