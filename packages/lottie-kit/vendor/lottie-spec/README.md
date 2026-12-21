# Lottie specification schema (vendored)

The official JSON Schema of the Lottie specification, version 1.0,
unchanged. Source: the npm package `@lottie-animation-community/
lottie-specs` 0.3.2, the Lottie Animation Community's JS bindings to
the specification (https://lottie.github.io/lottie-spec/). Licence: MIT,
copyright Lottie Animation Community; the notice is in `COPYING` and
stays with the schema.

`lottie.schema.jsonc` is plain JSON. It carries the `.jsonc` name only
because its long description strings cannot be wrapped to 80 columns
without changing the file, and the repository's line check is for our
own text.

`src/spec.ts` compiles it with Ajv (draft 2020-12) and refuses a file
that fails it, in words. To update: replace the schema with the same
file from a newer release, keep `COPYING`, change the version above and
run the package tests.
