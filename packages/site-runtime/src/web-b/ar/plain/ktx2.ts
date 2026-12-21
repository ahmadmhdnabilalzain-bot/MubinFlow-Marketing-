// Stands in for three's KTX2 loader inside the bundled AR viewer: its
// transcoder is a WebAssembly module, which the page's policy does not
// allow, and AR takes only plain models.
export class KTX2Loader {
  setTranscoderPath(): this { return this; }
  setWorkerLimit(): this { return this; }
  detectSupport(): this { return this; }
  dispose(): this { return this; }
  load(_url: string, _ok: unknown, _p: unknown, bad?: (e: Error) => void):
    void { bad?.(new Error("no KTX2 decoder here")); }
}
