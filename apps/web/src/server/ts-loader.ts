// The server's own files, and the workspace packages they read, are
// TypeScript source with imports that name no file ending. Node alone
// cannot load them, so the chat desk would never start: the server sets
// the loader up itself, however it was started (beside one already given,
// it changes nothing).
export async function ensureTsLoader(): Promise<void> {
  const { register } = await import(/* webpackIgnore: true */
    /* turbopackIgnore: true */ "tsx/esm/api");
  register();
}
