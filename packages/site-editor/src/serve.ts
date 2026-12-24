// `pnpm --filter @payroll/marketing-site-editor start [port]`
import type { AddressInfo } from "node:net";
import { marketingEditorServe } from "./server";

const raw = process.argv[2] ?? process.env["PORT"] ?? "4173";
const port = Number(raw);
if (!Number.isInteger(port) || port < 0 || port > 65535)
  throw new Error(`bad port: ${raw}`);
const s = await marketingEditorServe(port);
const a = s.address() as AddressInfo;
console.log(`MubinFlow live editor: http://127.0.0.1:${a.port}/`
  + "?preset=beams&lang=en");
