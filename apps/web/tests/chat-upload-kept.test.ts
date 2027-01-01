// The desk keeps a handed-over file at once and drops that copy after
// the turn. A file is stored under its own bytes, so the chat's copy is
// the same file: it must still be there to be used and read again.
import { expect, it, afterAll } from "vitest";
import { marketingChatKey } from "@payroll/contract";
import { setChatPeople } from "../src/server/chat";
import { noChatReviewer } from "../src/server/chat-run";
import { desk } from "../src/server/chat-desk-host";
import { deskEngine } from "../src/server/chat-desk-engine";
import { postFiles } from "../src/server/chat-desk-post";
import { CLIENT, jobWorld } from "./job-world";
import { seedThread } from "./thread-world";
process.env["MARKETING_AUTH"] = "scripted";
let w: Awaited<ReturnType<typeof jobWorld>>;
afterAll(async () => { await w?.kit.close(); });
it("a file handed over is still there after the turn", async () => {
  w = await jobWorld();
  setChatPeople({ agent: async () => ({ say: "ok" }),
    reviewer: noChatReviewer, watch: { notify: async () => {},
    read: async () => ({ ok: true, lost: false, reason: "",
      words: "ok to go" }) } });
  await seedThread(w, { build: true });
  const owner = { ...w.owner, client: CLIENT };
  await postFiles(owner, "website", { id: "f", text: "t" },
    [{ name: "a.png", bytes: new Uint8Array([137, 80, 78, 71]) }]);
  await (await desk()).run(CLIENT, "website");
  await new Promise((r) => setTimeout(r, 500));
  const g = await w.kit.ports.store.get(CLIENT, "intake-chat",
    marketingChatKey(CLIENT, "website"));
  const ref = g.ok ? g.record.uploads.at(-1)!.ref : "";
  expect((await w.kit.ports.files.read(CLIENT, ref)).ok).toBe(true);
}, 120_000);

// after the other test: its world is the one used here
it("a turn stopped while it ran leaves the file for the next try",
  async () => {
    const s = w.kit.ports.store as any;
    const put = await w.kit.ports.files.put(CLIENT, { purpose: "other",
      bytes: new TextEncoder().encode("our menu"), extension: "txt" });
    if (!put.ok) throw new Error(put.message);
    // the desk stops the turn once its words are on the record
    let stopped = false;
    const own = s.transaction.bind(s);
    const replace = s.replace.bind(s);
    s.transaction = async (...a: unknown[]) =>
      own(...a).finally(() => { stopped = true; });
    s.replace = async (...a: unknown[]) =>
      replace(...a).finally(() => { stopped = true; });
    const said = await (await deskEngine()).upload(CLIENT, "website", "",
      [{ name: "menu.txt", ref: put.ref }], () => {}, () => !stopped,
      w.owner.signer.userId);
    s.transaction = own;
    s.replace = replace;
    expect([stopped, said.ok]).toEqual([true, false]);
    expect((await w.kit.ports.files.read(CLIENT, put.ref)).ok).toBe(true);
  }, 60_000);
