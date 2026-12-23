// The owner's reading of what the jobs record. Every call asks for the
// owner first.
import { loadServer } from "../load";
import { requireOwner } from "../owner/access";

type Mod = typeof import("../service-notes-node");
export type { Notes } from "../service-notes-node";
const mod = () => loadServer<Mod>("service-notes-node.ts");

export async function ownerNotes() {
  await requireOwner();
  return (await mod()).serviceNotes();
}

export async function retireAsOwner(client: string, id: string) {
  await requireOwner();
  return (await mod()).retireLesson(client, id);
}
