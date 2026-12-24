// The pictures of an order's folder that a reviewer or signer is shown:
// those a document names by path, and those filed under the document's
// own folder, `docs/<artifact>...`. Nothing outside the order or the
// repository is read.
import fs from 'node:fs';
import path from 'node:path';

const PICTURE = /\.(png|jpe?g|webp)$/i;
const MOST_BYTES = 10 * 1024 * 1024;

const within = (file, root) => file.startsWith(root + path.sep);

/** The real path of a named picture under the order or the repository. */
function find(name, roots) {
  if (!PICTURE.test(name)) return null;
  for (const root of roots) {
    const file = path.resolve(root, name);
    if (!fs.existsSync(file)) continue;
    const real = fs.realpathSync(file);
    if (roots.some((r) => within(real, fs.realpathSync(r)))
      && fs.statSync(real).size <= MOST_BYTES) return real;
  }
  return null;
}

function picturesUnder(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { recursive: true }).map(String)
    .filter((f) => PICTURE.test(f)).map((f) => path.join(dir, f));
}

/** The tool host's two picture options for the order in `orderDir`. */
export function orderPictures(orderDir, repo = process.cwd()) {
  const roots = [orderDir, repo];
  return {
    pictureFile: (name) => {
      const file = find(name, roots);
      return file ? new Uint8Array(fs.readFileSync(file)) : null;
    },
    madePictures: (artifact) => {
      const docs = path.join(orderDir, 'docs');
      if (!fs.existsSync(docs)) return [];
      return fs.readdirSync(docs, { withFileTypes: true })
        .filter((e) => e.isDirectory() && e.name.startsWith(artifact))
        .flatMap((e) => picturesUnder(path.join(docs, e.name)))
        .sort().map((f) => path.relative(orderDir, f));
    },
  };
}
