// A client for the HTTP endpoint, for tests and live runs: connects
// over streamable HTTP, with a bearer token when one is given.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport }
  from "@modelcontextprotocol/sdk/client/streamableHttp.js";

export async function marketingConnect(url: string, token?: string):
  Promise<Client> {
  const c = new Client({ name: "marketing-library-client", version: "0" });
  await c.connect(new StreamableHTTPClientTransport(new URL(url),
    token ? { requestInit: { headers: {
      authorization: `Bearer ${token}` } } } : {}));
  return c;
}

/** GET a public file of the server; the status and the text. */
export async function marketingGet(url: string, token?: string):
  Promise<{ status: number; text: string }> {
  const r = await fetch(url, token ? { headers: {
    authorization: `Bearer ${token}` } } : {});
  return { status: r.status, text: await r.text() };
}
