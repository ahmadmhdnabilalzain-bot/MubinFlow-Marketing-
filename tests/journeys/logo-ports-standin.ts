/** The stand-in agents of a walk that drives the real logo kit maker:
 * the drawn mark and the agents' words only. No model is called. */
import path from "node:path";
import { pathToFileURL } from "node:url";

const lib = (f: string) => import(pathToFileURL(path.resolve(
  import.meta.dirname, "../../tools/lib", f)).href);
const { standInRoutes } = await lib("logo-standin-routes.mjs");
const { standInGuide, standInSymbols } =
  await lib("logo-symbol-sample.mjs");

const said = { verdict: "approve", reasons: ["stand-in"] };

export const standInLogoPorts = (tradeName: string) => (dir: string) => ({
  brief: async () => ({ ok: true, brief: "A home bakery in Dubai.",
    reviewer: "account-manager" }),
  symbols: standInSymbols(standInGuide(dir)),
  // a change keeps the route as it is: the walk reads the flow
  ask: async (task: string) => JSON.stringify(
    task.startsWith("Current route:") ? { route: {} } : standInRoutes(1)),
  readBack: async () => tradeName,
  seatAsk: async (q: { kind: string }) => q.kind === "consult"
    ? { stance: "approve", reasons: said.reasons } : said });
