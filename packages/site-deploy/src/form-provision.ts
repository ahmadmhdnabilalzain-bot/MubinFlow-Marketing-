// What a site's form server needs on the Cloudflare account beyond its
// code and bindings: the tables and the hourly job. Every statement is
// safe to run again. [unverified] Neither call was made against a real
// account; the test pins what is sent.
import { callJson, type Call } from "./api";
import { ok, refuse, type Answer } from "./answer";
import { SCHEMA } from "./d1-count";
import { HELD_SCHEMA } from "./hold";
import type { Http } from "./http";

export type FormFacts = {
  accountId: string; databaseId: string; script: string;
};
export const HOURLY = "17 * * * *";
const BASE = "https://api.cloudflare.com/client/v4/accounts";

type Step = { what: string; call: Pick<Call, "method" | "url" | "body"> };

function steps(f: FormFacts): Step[] {
  const root = `${BASE}/${encodeURIComponent(f.accountId)}`;
  const query = `${root}/d1/database/${encodeURIComponent(f.databaseId)}`
    + "/query";
  return [...[...SCHEMA, HELD_SCHEMA].map((sql): Step => ({
    what: "the database table", call: { method: "POST", url: query,
      body: JSON.stringify({ sql }) } })),
  { what: "the hourly job", call: { method: "PUT",
    url: `${root}/workers/scripts/${encodeURIComponent(f.script)}/schedules`,
    body: JSON.stringify([{ cron: HOURLY }]) } }];
}

/** Creates the tables, then sets the job; stops at the first refusal. */
export async function provisionForm(http: Http, secret: string,
  f: FormFacts): Promise<Answer> {
  const missing = Object.entries(f).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) {
    return refuse("not-connected", `missing: ${missing.join(", ")}`, "client");
  }
  const headers = { authorization: `Bearer ${secret}`,
    "content-type": "application/json" };
  for (const s of steps(f)) {
    try {
      const r = await callJson(http, { ...s.call, headers });
      if (r["success"] !== true) throw new Error("not accepted");
    } catch (e) {
      return refuse("refused-by-host", `${s.what} was not set up: ${
        e instanceof Error ? e.message : "fault"}`, "retry");
    }
  }
  return ok({});
}
