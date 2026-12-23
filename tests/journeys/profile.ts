// The business profile a client has once the app has saved it: what
// says whether the business is regulated. With none, a client counts as
// regulated and a person releases the ad words before they are sent.
import { marketingFixture } from "../../packages/marketing/src/marketing";
import type { World } from "./world";

export async function saveProfile(w: World, client: string) {
  const made = await w.h.ports.store.create(client, "profile",
    { ...marketingFixture("client-profile"), client } as never);
  if (!made.ok) throw new Error(made.message);
}
