// A journal of the files an ingest writes: the first bytes of each
// file are kept, so the whole change can be undone (LEDGER 4uv).
import fs from "node:fs";
import path from "node:path";

export class Journal {
  constructor(root) {
    this.root = root;
    this.saved = new Map();
  }

  save(rel) {
    if (this.saved.has(rel)) return;
    const f = path.join(this.root, rel);
    this.saved.set(rel, fs.existsSync(f) ? fs.readFileSync(f) : null);
  }

  write(rel, data) {
    this.save(rel);
    const f = path.join(this.root, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, data);
  }

  remove(rel) {
    this.save(rel);
    fs.rmSync(path.join(this.root, rel), { force: true });
  }

  /** Removes a file and the folders it leaves empty. */
  gone(f) {
    fs.rmSync(f, { force: true });
    for (let d = path.dirname(f); d.startsWith(this.root)
      && d !== this.root && fs.existsSync(d) && !fs.readdirSync(d).length;
      d = path.dirname(d)) fs.rmdirSync(d);
  }

  /** Puts every saved file back as it was (or removes it). */
  restore() {
    for (const [rel, bytes] of this.saved) {
      const f = path.join(this.root, rel);
      if (bytes === null) { this.gone(f); continue; }
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, bytes);
    }
  }
}
