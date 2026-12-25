// A separate model invents the unplanned clients (LEDGER 5bw): it is
// told nothing of how the agency works out what to ask.
import { writeFileSync } from "node:fs";
import { z } from "zod";
import { sdkSession } from "../../packages/runner/src";
import { askSide } from "./side";

const File = z.object({ name: z.string().regex(/^[a-z0-9-]+\.png$/),
  kind: z.enum(["screen", "photo", "weak", "private", "document"]),
  title: z.string(), lines: z.array(z.string()).max(6) });
const Out = z.object({ clients: z.array(z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  service: z.enum(["website", "organic-social", "logo-identity",
    "paid-social", "search-optimisation"]),
  persona: z.string(), files: z.array(File).max(3) })).length(6) });

const r = await askSide(sdkSession(), "You invent test clients for a "
  + "marketing agency in the United Arab Emirates. All names invented.",
  "Invent six UAE businesses as different from each other as you can "
  + "(avoid software firms, restaurants, salons and clinics), across at "
  + "least three services. Each has its own habits: one says very little, "
  + "one contradicts itself, one refuses to send a file. `persona` is "
  + "written to the person playing them (\"You ...\"), with their facts, "
  + "name and a fake number 050 000 00xx, and habits. `files` are what "
  + "they hold (made-up content in title and lines); some may be weak or "
  + "show private data.", Out, "claude-sonnet-5-6");
writeFileSync(new URL("./invented.json", import.meta.url),
  `${JSON.stringify(r.clients, null, 1)}\n`);
console.log(r.clients.map((c) => `${c.id} ${c.service}`).join("\n"));
