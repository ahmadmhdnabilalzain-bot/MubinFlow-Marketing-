// The server's own files, and the workspace packages they read, are
// TypeScript source with imports that name no file ending. Node alone
// cannot load them, so the chat desk would never start: a server begun
// without the loader (a bare `next start`) sets it up itself.
export async function ensureTsLoader(
  env: NodeJS.ProcessEnv = process.env,
  args: readonly string[] = process.execArgv): Promise<void> {
  if (`${env["NODE_OPTIONS"] ?? ""} ${args.join(" ")}`.includes("tsx")) {
    return;
  }
  const { register } = await import(/* webpackIgnore: true */
    /* turbopackIgnore: true */ "tsx/esm/api");
  register();
}
