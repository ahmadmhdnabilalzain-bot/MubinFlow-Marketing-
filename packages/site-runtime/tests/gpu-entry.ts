// Page script for the GPU browser test: mounts the field on #hero.
import { mountField, type Field, type FieldOptions } from "../src/gpu";

const q = new URLSearchParams(location.search);
const brk = q.get("break");
const o: FieldOptions = {};
const n = Number(q.get("n") ?? 0);
if (n > 0) {
  const c = { full: n, phone: n };
  o.counts = { webgpu: c, webgl2: c };
}
if (brk === "webgpu" || brk === "webgl2") {
  o.starts = { [brk]: async () => { throw new Error("injected failure"); } };
}
const field = mountField(document.getElementById("hero")!, o);
(window as unknown as { __field: Field }).__field = field;
