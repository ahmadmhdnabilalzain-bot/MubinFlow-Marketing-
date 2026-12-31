// Exports taken without an import line: the finder cannot follow these
// loads, so each is stated here with the program that makes it.
import { CODE, TEST } from './tree.mjs';

const WHOLE = [
  // tools/lib/web-runtime/registry.mjs names the export as text
  /^tools\/lib\/web-runtime\/(core\.ts$|markup\/)/,
  // tools/lib/web-bundle.mjs puts these in place of three's decoders
  /^packages\/site-runtime\/src\/web-b\/ar\/plain\//,
  // tools/lib/element-library.mjs counts every list each file exports
  /^tools\/lib\/asset-3d\/models-/,
  // a person calls it once to fetch the models face hold reads
  /^packages\/video-tools\/src\/face-hold\.ts$/,
  // apps/web ads preview loads the module named by an environment value
  /^apps\/web\/tests\/e2e\/ads-fixture\.ts$/,
];

// a test runner calls the default export of the file its setting names
const RUNNER = /(globalSetup|setupFiles|test-reporter)[:=]\s*([^\n]*)/g;

function runnerFiles(tree) {
  const named = tree.files.filter((f) => CODE.test(f))
    .flatMap((f) => [...tree.read(f).matchAll(RUNNER)]
      .flatMap((m) => [...m[2].matchAll(/[\w./-]+\.(ts|mjs|js)/g)]
        .map((x) => x[0].replace(/^(\.\/)+/, ''))));
  return (file) => named.some((n) => file === n || file.endsWith(`/${n}`));
}

/** True when `file#name` is loaded by a way other than an import. */
export function loadedByName(tree) {
  const runner = runnerFiles(tree);
  const code = tree.files.filter((f) => CODE.test(f));
  // a file no program reaches, such as a starter's optional example, still
  // asks for what it imports from a module of its own package
  const home = (file) => file.split('/').slice(0, 2).join('/');
  const beside = (file, name) => {
    const stem = file.split('/').at(-1).replace(/\.\w+$/, '');
    const asks = new RegExp(`import[^;'"]*\\b${name}\\b[^;'"]*from\\s+`
      + `['"]\\.[^'"]*/${stem}(\\.\\w+)?['"]`);
    return code.some((f) => f !== file && f.startsWith(home(file))
      && !TEST.test(f) && asks.test(tree.read(f)));
  };
  // tools/gen-web-blocks.mjs reads this from every package's index
  const listed = (file, name) => /^packages\/[^/]+\/src\/index\.ts$/
    .test(file) && /^(MARKETING_)?WEB_BLOCKS$/.test(name);
  return (file, name) => WHOLE.some((w) => w.test(file))
    || (name === 'default' && runner(file))
    || beside(file, name) || listed(file, name);
}
