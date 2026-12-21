// The QA gate over a delivered bundle (review round 3): the finished
// site files, as the client receives them, are written to a folder,
// served and opened like the build's final page. Every page of the site
// is read (the 404 page is a page too, but it is read as an error page,
// so it is left out). Returns the faults, each led by its page.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { siteQaFaults } from './site-qa.mjs';
import { FORM_HANDLER } from './site-form-bind.mjs';

const isPage = (f) => /\.html?$/i.test(f) && !/(^|\/)404\.html$/i.test(f);

/** `files`: [{ path, bytes }]; `qa` replaces the gate (tests). */
export async function bundleQaFaults(files, { qa = siteQaFaults,
  handlers = [FORM_HANDLER] } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bundle-qa-'));
  try {
    for (const f of files) {
      const to = path.join(dir, f.path);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.writeFileSync(to, Buffer.from(f.bytes));
    }
    const out = [];
    for (const f of files.map((x) => x.path).filter(isPage)) {
      const faults = await qa(path.join(dir, f), { handlers });
      out.push(...faults.map((x) => `${f}: ${x}`));
    }
    return out;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
