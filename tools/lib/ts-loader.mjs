// tsx for a tool run as plain `node`, which cannot load the packages'
// TypeScript. It is taken by a road no bundler follows: tsx must stay out
// of the app's build (tools/web-imports.test.mjs). Every file of tools/lib
// the app can reach loads it through here.
export function tsxApi() {
  const { createRequire } = process.getBuiltinModule('node:module');
  return createRequire(import.meta.url)('tsx/esm/api');
}
