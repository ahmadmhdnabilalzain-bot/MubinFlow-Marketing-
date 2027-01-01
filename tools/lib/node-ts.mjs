// Plain node cannot resolve the engine's imports without an extension, so
// the loader goes in first. Inside a bundle the loader's file is absent:
// the bundler has resolved those imports itself.
try {
  await import(/* webpackIgnore: true */ /* turbopackIgnore: true */
    './ts-load.mjs');
} catch (e) {
  if (e?.code !== 'ERR_MODULE_NOT_FOUND') throw e;
}
