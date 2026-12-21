// Stands in for three's mesh decoder inside the bundled AR viewer. The
// real one starts a WebAssembly module the moment it is loaded, which
// the page's policy does not allow, and AR takes only plain models (the
// build refuses a model that needs a decoder), so this one never decodes.
export const MeshoptDecoder = {
  supported: false,
  ready: Promise.resolve(),
  useWorkers(): void { /* no workers */ },
  decodeGltfBuffer(): never { throw new Error("no mesh decoder here"); },
  decodeGltfBufferAsync(): Promise<never> {
    return Promise.reject(new Error("no mesh decoder here"));
  },
};
