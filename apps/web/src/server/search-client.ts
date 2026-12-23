// The client app's side of the search order (LEDGER 4ry, 4sy): the
// change set shown in the client's language, the two acts, and the
// client's own message list. Thin over search-doors-node.ts, which a file
// address loads so the bundler never reads the workspace packages.
import { getLocale } from "next-intl/server";
import { kit } from "./host";
import { records } from "./chat";
import { loadServer } from "./load";
import type { SearchAct } from "./search-doors-node";
import { requireClientPerson } from "./seat";

const doors = () => loadServer<typeof import("./search-doors-node")>(
  "search-doors-node.ts");
const lang = async () => ((await getLocale()) === "ar" ? "ar" : "en");

export const searchIdOf = async (piece: string | undefined) =>
  (await doors()).searchIdOf(piece);

/** The change set of one order, for the signed-in client only. */
export async function viewSearch(id: string) {
  const seat = await requireClientPerson();
  return (await doors()).searchViewOf(await records(), seat.client, id,
    await lang());
}

/** The client's approve or comment on the shown change set. */
export async function actSearch(id: string, act: SearchAct) {
  const seat = await requireClientPerson();
  const d = await doors();
  const env = { records: await records(),
    host: { ports: (await kit()).ports } } as never;
  return d.actOnSearch(env, seat.client, id, act);
}

/** The signed-in client's messages, newest first. */
export async function messagesOf() {
  const seat = await requireClientPerson();
  return (await doors()).outboxOf(await records(), seat.client,
    await lang());
}
