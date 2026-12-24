// What a call carried, file by file, for the record at the door: whole,
// or in part and why. A pool file named in neither was not sent.
import fs from "node:fs";
import path from "node:path";

const onDisk = (root, f) => {
  const p = path.join(root, f);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
};

function ruleParts(o, add) {
  for (const f of o.files) {
    if (o.lean) add(f.path, "lean: only the rules of this action");
    else if (!f.text.includes(onDisk(o.root, f.path))) {
      add(f.path, "cut to the rules of this service");
    } else add(f.path);
  }
  for (const x of o.mods.filter((m) => !m.dup)) {
    for (const f of x.m.files) {
      if (!x.text) add(f, "check only: its text is not sent");
      else if (o.lean) add(f, "lean: only the rules of this action");
      else if (x.m.inline === "whole") add(f);
      else add(f, "a list drawn from the file, not the file");
    }
  }
}

export function carriedOf(o) {
  const whole = new Set();
  const part = {};
  const add = (f, why) => {
    if (!why) whole.add(f);
    else part[f] = part[f] ? `${part[f]}; ${why}` : why;
  };
  ruleParts(o, add);
  for (const g of o.opened ?? []) {
    add(g.file, g.sections ? "sections of the guide only" : undefined);
  }
  for (const p of o.passages ?? []) {
    add(p.path, `passage ${p.id.split("#")[1]}`);
  }
  for (const f of whole) delete part[f];
  return { whole: [...whole], part };
}
