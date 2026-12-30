// The made-up client's answers, filed while the app is down: the app
// holds its records in memory, so a second writer is never heard.
import path from "node:path";
import { marketingChatKey } from "@payroll/contract";
import { marketingBriefHash, marketingIntakeOpen }
  from "@payroll/marketing/marketing";
import { openFileHost } from "@payroll/marketing-host-file";
import { giveList } from
  "../../../../packages/signup/tests/list-kit";
import type { Server } from "./kit";

async function freed(folder: string) {
  for (let i = 0; ; i++) {
    const r = await openFileHost(path.join(folder, "host"), {});
    if (r.ok) return r.host;
    if (i > 60) throw new Error(r.message);
    await new Promise((done) => setTimeout(done, 1000));
  }
}

/** Answers the whole list of every order not yet paid; with `short`,
 * all but the first line of each. */
export async function answerList(folder: string, client: string,
  short = false) {
  const filed: string[] = [];
  let host = await freed(folder);
  try {
    const got = await host.ports.store.list(client, "signup-order");
    if (!got.ok) throw new Error(got.message);
    const open = got.records.map((x) => x.record as any)
      .filter((x) => x.state !== "paid");
    for (const order of open) {
      const services: string[] = order.service ? [order.service]
        : order.orderedServices;
      for (const service of services) {
        const first = marketingIntakeOpen({ client, order: order.id,
          service, floor: {}, uploads: [], assetsMissing: {},
          benchmarks: [] } as never).filter((f) => !["references",
          "assets", "deliverables"].includes(f)).slice(0, 1);
        await giveList(host.ports.store, client, order.id, service,
          short ? first : []);
        filed.push(service);
      }
    }
    // a second open reads the records as the application will
    await host.close();
    host = await freed(folder);
    for (const service of filed) {
      await yesAsStored(host.ports.store, client, service);
    }
  } finally { await host.close(); }
}

/** The one yes is to the brief as the store hands it back after a
 * reload: the yes names the text shown, in the order of its fields. */
export async function yesAsStored(
  store: Awaited<ReturnType<typeof freed>>["ports"]["store"],
  client: string, service: string) {
  const key = marketingChatKey(client, service);
  const r = await store.get(client, "intake-chat", key);
  if (!r.ok) throw new Error(r.message);
  const briefYes = { ...r.record.briefYes!,
    hash: marketingBriefHash(r.record) };
  const put = await store.replace(client, "intake-chat",
    { ...r.record, briefYes }, r.version);
  if (!put.ok) throw new Error(put.message);
}

type Page = import("playwright").Page;

/** Signs a signed-up client in by the emailed code. */
export async function signBack(p: Page, url: string, email: string) {
  await p.goto(`${url}/sign-in`);
  await p.fill("#email", email);
  await p.click("form:has(#email) button");
  const note = await p.locator("[data-testid=scripted-code]").innerText();
  await p.fill("#code", /\d{6}/.exec(note)![0]);
  await p.click("form:has(#code) button");
  await p.waitForURL(/\/client$/);
}

/** The client answers, the app comes back, and the same client signs in
 * again by the code (sessions end with the app) and returns to the page
 * they were on. */
export async function answerAndReturn(p: Page, o: { folder: string;
  client: string; email: string; short?: boolean;
  app: Server; up: () => Promise<Server> }): Promise<Server> {
  const at = new URL(p.url());
  o.app.stop();
  await answerList(o.folder, o.client, o.short);
  const app = await o.up();
  await signBack(p, app.url, o.email);
  await p.goto(app.url + at.pathname + at.search);
  return app;
}
