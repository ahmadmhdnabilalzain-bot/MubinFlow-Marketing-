// Stands in for three's Draco loader inside the bundled AR viewer: the
// real file reads its decoder's address from the module's own URL, which
// a single bundled script does not have, and a plain model needs none.
export class DRACOLoader {
  setDecoderPath(): this { return this; }
  setDecoderConfig(): this { return this; }
  setWorkerLimit(): this { return this; }
  preload(): this { return this; }
  dispose(): this { return this; }
  load(_url: string, _ok: unknown, _p: unknown, bad?: (e: Error) => void):
    void { bad?.(new Error("no Draco decoder here")); }
}
