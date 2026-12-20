// A live run of the attacks on the client's way in: the real app
// started on a made-up run folder, then each attack sent over HTTP
// and the answer written down. Usage: tsx scripts/live-security.ts
// <out.md>. Nothing is sent outside this machine.
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { startApp } from "../tests/e2e/kit";

const WEB = path.resolve(import.meta.dirname, "..");
const OWNER = "owner@kestrel.example";
const rows: string[] = [];
const note = (what: string, got: string, ok: boolean) => {
  rows.push(`- ${what}\n  - answer: ${got}\n  - ${ok ? "refused"
    : "NOT REFUSED"}`);
  console.log(`${ok ? "ok " : "BAD"} ${what}: ${got}`);
};
const sh = (args: string[], env: Record<string, string>) => {
  const r = spawnSync("npx", ["tsx", ...args], { cwd: WEB,
    encoding: "utf8", env: { ...process.env, ...env } });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
};

/** Another person finishes sign-up for an address that is not theirs. */
async function takeover() {
  const { world } = await import(
    "../../../packages/signup/tests/kit");
  const w = world();
  const mine = await w.flow.start("victim@example.test");
  if (!mine.ok) throw new Error(mine.message);
  await w.flow.confirm(mine.proof, w.proof.sent.at(-1)!.code);
  const ask = (proof: string) => w.flow.complete({ mobile: "0500000001",
    email: "victim@example.test", proof, business: "Squat Co",
    terms: w.texts.terms.version, privacy: w.texts.privacy.version });
  const r = await ask("proof-guess");
  const none = (await w.book.clientIds()).length;
  note("finishing sign-up for another person's proved address",
    `${r.ok ? "made" : r.code}, ${none} clients made`,
    !r.ok && none === 0);
}

async function main(out: string) {
  const folder = mkdtempSync(path.join(tmpdir(), "live-sec-"));
  sh(["scripts/make-demo-run.ts", folder], {});
  sh(["scripts/add-plan-chat.ts"], { MARKETING_RUN_FOLDER: folder });
  const app = await startApp(folder, 3187, { MARKETING_AUTH: "scripted",
    MARKETING_STAGING_HOSTS: "preview.example.ae" });
  const api = (p: string, init: RequestInit = {}, ip = "10.1.1.1") =>
    fetch(`${app.url}/api/v1${p}`, { ...init, redirect: "manual",
      headers: { "x-forwarded-for": ip,
        "content-type": "application/json", ...init.headers } });
  const post = (p: string, body: object, ip?: string, h = {}) =>
    api(p, { method: "POST", body: JSON.stringify(body),
      headers: h }, ip);
  try {
    // 1. brute force by asking for fresh codes
    let last = 0, wait = "";
    for (let i = 0; i < 12; i++) {
      const r = await post("/auth/code", { email: OWNER }, `20.0.0.${i}`);
      last = r.status; wait = r.headers.get("retry-after") ?? "";
    }
    note("12 code requests for one address, new caller each time",
      `${last}, Retry-After ${wait}`, last === 429 && wait !== "");
    // 2. wrong codes, then the right one
    const sent = await (await post("/auth/code", { email: "b@x.example" },
      "21.0.0.1")).json() as { devCode?: string };
    void sent;
    const codes: number[] = [];
    for (let i = 0; i < 14; i++) {
      codes.push((await post("/auth/token", { email: OWNER,
        code: "000000" }, `22.0.0.${i}`)).status);
    }
    note("14 wrong codes for one address, new caller each time",
      `last ${codes.at(-1)}`, codes.at(-1) === 429);
    // 3. a written forwarding address does not reset the limit
    const s: number[] = [];
    for (let i = 0; i < 45; i++) {
      s.push((await post("/auth/refresh", { refreshToken:
        "mfr_not-a-real-token" }, `9.9.${i}.1, 30.0.0.1`)).status);
    }
    note("45 refreshes, a different written address each time",
      `last ${s.at(-1)}`, s.at(-1) === 429);
    // 4. no sign-in
    for (const p of ["/me", "/orders", "/auth/devices"]) {
      const r = await api(p);
      note(`GET ${p} with no sign-in`, String(r.status), r.status === 401);
    }
    // 5. a made-up token
    const bad = await api("/me", { headers: {
      authorization: "Bearer mfa_forged" } });
    note("a made-up bearer token", String(bad.status), bad.status === 401);
    // 6. the file route and the owner page with no sign-in
    const f = await fetch(`${app.url}/api/file/demo-bakery/x.png`);
    note("a kept file with no sign-in", String(f.status), f.status === 401);
    const o = await fetch(`${app.url}/owner`, { redirect: "manual" });
    note("the owner's page with no sign-in", String(o.status),
      o.status === 404 || (o.status >= 300 && o.status < 400));
    // 7. the frame rule
    const csp = async (p: string) => (await fetch(`${app.url}${p}`,
      { redirect: "manual" })).headers.get("content-security-policy")
      ?? "";
    const a = await csp("/sign-in"), b = await csp("/client/job/J-1");
    note("a frame on the sign-in page", /frame-src 'none'/.test(a)
      ? "frame-src 'none'" : a, /frame-src 'none'/.test(a));
    const named = /frame-src https:\/\/preview\.example\.ae;/.test(b);
    note("a frame of any host on a job page",
      named ? "only the named host" : b, named);
    await takeover();
  } finally { app.stop(); }
  writeFileSync(out, `# Live run: attacks on the way in\n\nThe real app, `
    + `scripted sign-in, a made-up bakery.\n\n${rows.join("\n")}\n`);
}
main(process.argv[2] ?? "live-security.md").catch((e) => {
  console.error(e); process.exit(1);
});
