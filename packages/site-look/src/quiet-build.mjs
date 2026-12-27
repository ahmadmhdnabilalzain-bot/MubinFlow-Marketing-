// The one way a browser is started to take a page: the headless shell
// wherever it stands, and a browser that does not open is tried again.
import { existsSync, readdirSync, realpathSync, statSync }
  from "node:fs";
import { basename, dirname, join } from "node:path";

/** A browser that paints the same way each time: in software, one raster
 * thread, no part repainted on its own, no late decode, one colour. */
export const STEADY = ['--disable-gpu', '--disable-partial-raster',
  '--num-raster-threads=1', '--disable-checker-imaging',
  '--disable-image-animation-resync', '--disable-threaded-animation',
  '--disable-threaded-scrolling', '--disable-lcd-antialiasing',
  '--disable-skia-runtime-opts', '--force-color-profile=srgb'];

const SHELL = /^(chrome-headless-shell|headless_shell)$/;
const TRIES = 3;

/** The shell at `at`: the file itself, or the one inside the folder. */
function shellIn(at) {
  if (!existsSync(at)) return undefined;
  if (!statSync(at).isDirectory()) return at;
  return readdirSync(at, { recursive: true }).map(String)
    .filter((f) => SHELL.test(basename(f))).map((f) => join(at, f))[0];
}

/** The headless shell for the full build at `path`: of the same revision
 * beside it, or beside a lone `chromium`; else `path` itself. The full
 * build has its maker's services, which call out. A link is read as the
 * build it names, where that is the one that has a shell. */
export function quietExe(path) {
  const named = existsSync(path) ? realpathSync(path) : path;
  const got = shellFor(named);
  return got === named ? shellFor(path) : got;
}

function shellFor(path) {
  const m = /^(.*)\/chromium-(\d+)\//.exec(path);
  if (m) return shellIn(`${m[1]}/chromium_headless_shell-${m[2]}`) ?? path;
  if (basename(path) !== "chromium") return path;
  const root = dirname(path);
  const beside = existsSync(root) ? readdirSync(root)
    .filter((d) => d.startsWith("chromium_headless_shell")).sort() : [];
  return beside.reverse().map((d) => shellIn(join(root, d)))
    .find(Boolean) ?? path;
}

/** `chromium.launch(options)`, quiet and tried three times. */
export async function launchQuiet(chromium, options = {}) {
  const { executablePath, ...rest } = options;
  const exe = executablePath ? { executablePath: quietExe(executablePath) }
    : {};
  for (let n = 1; ; n += 1) {
    try {
      return await chromium.launch({ ...exe, ...rest });
    } catch (e) {
      if (n >= TRIES) throw e;
    }
  }
}
