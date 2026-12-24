// The one site we put live, and the one DNS we write: our own. A
// client gets the zip, the guide and help in the chat (4qt, 4rz).
import { type Refusal, refuse } from "./answer";

/** Our own site's recorded order and the owner's yes. */
export type OwnSite = { order: string; ownerYes: string };

export const OWN_SITE_ORDER = "mubinflow-ae-site";

export const isOwnSite = (own: OwnSite | undefined): boolean =>
  own?.order === OWN_SITE_ORDER && own.ownerYes.trim() !== "";

/** The refusal for putting a client's website live, or null. */
export const clientSite = (own: OwnSite | undefined): Refusal | null =>
  isOwnSite(own) ? null : refuse("client-site", "we do not put a client's "
    + "website live: hand over the zip and the guide, and help in the chat",
  "client");
