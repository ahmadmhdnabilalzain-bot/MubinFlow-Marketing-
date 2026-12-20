// The studio's tsconfig has no resolveJsonModule; esbuild bundles the
// data file as it is, so the type is declared here, once.
declare module '*.json' {
  const value: unknown;
  export default value;
}
