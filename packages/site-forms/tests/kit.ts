// Shared by the tests: the CRM connector and the email connector, each
// on its own recorded stand-in (no live call), a clock fixed to Monday
// 11:00 Gulf time, one form spec and a post that a person would send.
import { randomUUID } from "node:crypto";
import {
  CLIENT, json, rig as crmRig, START, type Route,
} from "../../connect-crm/tests/kit";
import { DOMAIN, rig as mailRig, type World }
  from "../../connect-email/tests/kit";
import { createFormHandler, emailInbox, type Doors } from "../src";

export { CLIENT, DOMAIN, START, json };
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

export async function world(route: Route = upsertOk,
  w: Partial<World> = {}, s: object = spec()) {
  const crm = await crmRig(route);
  const mail = await mailRig(w);
  const inbox = emailInbox(mail.email, { domain: DOMAIN,
    from: { address: `hello@${DOMAIN}`, name: "Demo Bakery" },
    authorisedAt: "2026-12-01T08:00:00.000Z",
    unsubscribe: { urlTemplate: "https://demobakery.example/u/{id}" } });
  const doors: Doors = { crm: crm.crm, inbox, cap: crm.cap,
    clock: crm.host.ports.clock };
  return { crm, mail, doors, form: createFormHandler(s, doors) };
}
export type World2 = Awaited<ReturnType<typeof world>>;

/** The upserted contact, as the stand-in HubSpot received it. */
export const upserted = (w: World2): any => {
  const r = w.crm.posts()[0];
  return r ? JSON.parse(new TextDecoder().decode(r.body)) : undefined;
};
