// Shared by the tests: the CRM connector on its recorded stand-in and
// the plain mail door on a recorded transport (no live call), a clock
// fixed to Monday 11:00 Gulf time, one form spec and a post that a
// person would send.
import { randomUUID } from "node:crypto";
import {
  CLIENT, json, rig as crmRig, START, type Route,
} from "../../connect-crm/tests/kit";
import { createFormHandler, plainInbox, type Doors, type InboxNote }
  from "../src";

export { CLIENT, START, json };
export const T0 = Date.parse(START);

export const upsertOk: Route = (r, u) => r.method === "POST"
  && u.pathname === "/crm/v3/objects/contacts/batch/upsert"
  ? json(200, { status: "COMPLETE", results: [{ id: "77", new: true,
    properties: {} }] }) : undefined;

export const spec = (over: object = {}) => ({ id: "contact",
  client: CLIENT, business: { en: "Demo Bakery", ar: "مخبز العرض" },
  languages: ["en", "ar"], action: "/forms/contact", phone: "optional",
  message: "optional", destination: "both", crm: { provider: "hubspot" },
  inbox: { to: "orders@demobakery.example" }, ...over });

export const post = (over: object = {}) => ({ formId: "contact",
  lang: "en", submissionId: "sub-" + randomUUID(), name: "Amal Haddad",
  email: "amal@customers.example", phone: "050 123 4567",
  message: "Do you deliver an Eid box to Sharjah?", website: "",
  consent: "on", openedAt: String(T0 - 60_000),
  consentAt: String(T0 - 5_000), ...over });

/** The transport: keeps each note it took; `down` makes it refuse. */
export function outbox(down = false) {
  const sent: InboxNote[] = [];
  return { sent, send: async (note: InboxNote) => {
    if (down) throw Object.assign(new Error("down"),
      { code: "provider-down" });
    sent.push(note);
    return { messageId: `msg-${sent.length}` };
  } };
}

export async function world(route: Route = upsertOk,
  w: { down?: boolean } = {}, s: object = spec()) {
  const crm = await crmRig(route);
  const mail = outbox(w.down);
  const doors: Doors = { crm: crm.crm, inbox: plainInbox(mail.send),
    cap: crm.cap, clock: crm.host.ports.clock };
  return { crm, mail, doors, form: createFormHandler(s, doors) };
}
export type World2 = Awaited<ReturnType<typeof world>>;

/** The upserted contact, as the stand-in HubSpot received it. */
export const upserted = (w: World2): any => {
  const r = w.crm.posts()[0];
  return r ? JSON.parse(new TextDecoder().decode(r.body)) : undefined;
};
