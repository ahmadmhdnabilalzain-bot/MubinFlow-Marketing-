// The website order's file, opened from the client's signed intake
// (LEDGER 4lc, 4lm). The flow's tools tick an order only when
// `<dir>/<client>/order.json` exists, and only the flow's own `init`
// writes it: this opens it through `init`, from the intake the chat
// signed (kept as a file by `handOver`), never by hand. A verified
// payment calls it before its payment is put on the file. A paid order
// with no signed intake is named, not faked.
import fs from "node:fs";
import path from "node:path";
import { marketingChatKey } from "@payroll/contract";
import type { ProdHost } from "./build";
import {
  applyPayments, filesIn, recordVerifiedPayment, type OrderDeps,
} from "./runner-orders";
import {
  briefOnOrder, keepSignedIntake, namesOnOrder,
} from "./order-inputs";

export type Opened = { ok: true; file: string; opened: boolean }
  | { ok: false; code: "no-intake" | "refused" | "no-tools";
    message: string };

type Flow = { main(argv: string[]): Promise<void> };
type Chat = { signedRef?: string };

/** The chat's record of a client's website order: its signed intake's
 * file reference, when the chat was handed over. */
async function signedRefOf(h: ProdHost, client: string, order: string):
Promise<string | undefined> {
  const r = await h.ports.store.get(client, "intake-chat" as never,
    marketingChatKey(client, "website"));
  const st = r.ok ? (r.record as Chat & { order?: string }) : undefined;
  return st?.order === order ? st.signedRef : undefined;
}

/** The job number the sign-up opened for the order: the client's
 * pick and the revision rounds are filed under it, and the order's
 * port looks them up by the file's `jobNumber`. */
async function jobNumberOf(h: ProdHost, client: string, order: string):
Promise<string | undefined> {
  const l = await h.ports.store.list(client, "job" as never);
  if (!l.ok) return undefined;
  const row = l.records.map((r) => r.record as { number?: string;
    order?: string }).find((j) => j.order === order);
  return row?.number;
}

/** Runs one flow command; the flow sets `process.exitCode` to refuse. */
async function through(flow: Flow, argv: string[]) {
  process.exitCode = 0;
  const lines: string[] = [];
  const log = console.log;
  console.log = (...a: unknown[]) => { lines.push(a.join(" ")); };
  try { await flow.main(argv); } finally { console.log = log; }
  const refused = process.exitCode !== 0;
  process.exitCode = 0;
  return { refused, lines };
}

/** What the website machine is told of a verified payment. */
export type PaidEvent = { client: string; order: string;
  event: { id: string; amountFils: number }; at: string };

/** The job number and the signed records on a new order file. */
async function keepRecords(h: ProdHost, p: PaidEvent, file: string) {
  const number = await jobNumberOf(h, p.client, p.order);
  if (!number) return;
  const o = JSON.parse(fs.readFileSync(file, "utf8")) as object;
  fs.writeFileSync(file, JSON.stringify({ ...o, jobNumber: number },
    null, 2) + "\n");
  await briefOnOrder(h, p.client, number, file);
}

/** Opens the order file of a paid website order, once; a file that
 * stands is left as it is. Then records the verified payment and puts
 * every recorded payment on the file: the payment is kept before the
 * file exists, so none is lost to the order that has no file yet. */
export async function openWebsiteOrder(h: ProdHost, d: OrderDeps,
  dir: string, p: PaidEvent): Promise<Opened> {
  const flow = (d.flow ?? d.tools?.flow) as Flow | undefined;
  if (!flow) return { ok: false, code: "no-tools",
    message: "the flow's tools are not loaded" };
  const file = path.resolve(dir, p.client, "order.json");
  if (fs.existsSync(file)) {
    await recordVerifiedPayment(h.db, p);
    await applyPayments(h.db, filesIn(dir));
    return { ok: true, file, opened: false };
  }
  const ref = await signedRefOf(h, p.client, p.order);
  if (!ref) return { ok: false, code: "no-intake",
    message: `no signed intake of order ${p.order}: the chat was not `
    + "handed over" };
  const bytes = await h.ports.files.read(p.client, ref);
  if (!bytes.ok) return { ok: false, code: "no-intake",
    message: bytes.message };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const signed = keepSignedIntake(path.dirname(file), bytes.bytes);
  const r = await through(flow, ["init", file, "--intake", signed,
    "--client", p.client, "--order-id", p.order,
    "--signed", "client-brief", ...(d.conceptPath === "council" ? []
      : ["--concept-path", "cards"])]);
  if (r.refused) {
    fs.rmSync(file, { force: true });
    return { ok: false, code: "refused", message: r.lines
      .filter((l) => l.startsWith("REFUSED")).join("; ")
      || "the flow refused to open the order" };
  }
  await keepRecords(h, p, file);
  if (d.conceptPath !== "council") await namesOnOrder(h, p.client, file);
  await recordVerifiedPayment(h.db, p);
  await applyPayments(h.db, filesIn(dir));
  return { ok: true, file, opened: true };
}
