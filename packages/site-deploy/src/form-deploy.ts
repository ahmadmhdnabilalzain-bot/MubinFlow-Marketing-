// The coded deploy of a site's form server from `<out>.server.json`: the
// script with its bindings, then its tables and hourly job
// (form-provision.ts). `planForm` is the dry run. The database and the
// key store must exist already; their ids are facts. Sending is left
// off: nothing here sets MAIL_SENDING. [unverified] No call was made
// against a real account; the test pins what is sent.
import { callJson } from "./api";
import { ok, refuse, type Answer, type Refusal } from "./answer";
import { SCHEMA } from "./d1-count";
import { HOURLY, provisionForm } from "./form-provision";
import { HELD_SCHEMA } from "./hold";
import type { Http } from "./http";

export type FormDeploy = {
  /** The text of `<out>.server.json`. */
  config: string;
  /** The bundled Worker module. */
  code: string;
  facts: { accountId: string; script: string; databaseId: string;
    keysId: string; inbox: string; mailFrom: string;
    stage: "live" | "preview" };
  /** Bindings a launch adds (its test mark, sending once switched). */
  extra?: { type: string; name: string; text: string }[];
};
const BASE = "https://api.cloudflare.com/client/v4/accounts";
/** Per minute: one connection's sends; counted clicks, the whole site. */
const LIMITS = { LIMIT: { id: "1001", limit: 5 },
  CLICKS: { id: "1002", limit: 300 } };

function bindings(f: FormDeploy["facts"]) {
  return [
    { type: "d1", name: "COUNTS", id: f.databaseId },
    { type: "kv_namespace", name: "HOLD_KEYS", namespace_id: f.keysId },
    ...Object.entries(LIMITS).map(([name, l]) => ({ type: "ratelimit", name,
      namespace_id: l.id, simple: { limit: l.limit, period: 60 } })),
    // a preview mails nothing, and its stand-in inbox is not verified
    ...(f.stage === "live" ? [{ type: "send_email", name: "EMAIL",
      destination_address: f.inbox }] : []),
    ...Object.entries({ STAGE: f.stage, SITE_FORM_INBOX: f.inbox,
      MAIL_FROM: f.mailFrom })
      .map(([name, text]) => ({ type: "plain_text", name, text })),
  ];
}

function fault(i: FormDeploy): Refusal | null {
  const missing = Object.entries(i.facts).filter(([, v]) => !v)
    .map(([k]) => k);
  if (missing.length) {
    return refuse("not-connected", `missing: ${missing.join(", ")}`, "client");
  }
  try {
    const c = JSON.parse(i.config) as { form?: { id?: string } };
    if (c.form?.id) return null;
  } catch { /* named below */ }
  return refuse("invalid-input", "the server config file is not one the "
    + "build wrote", "client");
}

const tables = () => [...SCHEMA, HELD_SCHEMA]
  .map((q) => /EXISTS (\w+)/.exec(q)?.[1]);

/** What a deploy would create or change, one line each. */
export function planForm(i: FormDeploy): Answer<{ lines: string[] }> {
  const bad = fault(i);
  if (bad) return bad;
  return ok({ lines: [`Worker script ${i.facts.script}`,
    ...bindings(i.facts).map((b) => `binding ${b.name} (${b.type})`),
    ...tables().map((t) => `table ${t}, if not there`),
    `hourly job ${HOURLY}`, "sending: off"] });
}

export async function deployForm(http: Http, secret: string,
  i: FormDeploy): Promise<Answer> {
  const bad = fault(i);
  if (bad) return bad;
  const f = i.facts;
  const body = new FormData();
  body.set("metadata", new Blob([JSON.stringify({ main_module: "worker.js",
    compatibility_date: "2026-07-01",
    bindings: [...bindings(f), ...(i.extra ?? [])],
    // MAIL_SENDING is switched on by hand: an upload must not drop it
    keep_bindings: ["plain_text", "secret_text"],
    compatibility_flags: ["nodejs_compat"] })],
  { type: "application/json" }));
  body.set("worker.js", new Blob([i.code],
    { type: "application/javascript+module" }), "worker.js");
  try {
    const r = await callJson(http, { method: "PUT", body,
      url: `${BASE}/${encodeURIComponent(f.accountId)}/workers/scripts/${
        encodeURIComponent(f.script)}`,
      headers: { authorization: `Bearer ${secret}` } });
    if (r["success"] !== true) throw new Error("not accepted");
  } catch (e) {
    return refuse("refused-by-host", `the script was not uploaded: ${
      e instanceof Error ? e.message : "fault"}`, "retry");
  }
  return provisionForm(http, secret, { accountId: f.accountId,
    databaseId: f.databaseId, script: f.script });
}
