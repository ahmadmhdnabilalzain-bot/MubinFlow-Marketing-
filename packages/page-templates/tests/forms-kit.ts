// A local server for the form tests and the live run: it serves a page
// and receives its post through the real site-forms handler. The inbox
// door is a stand-in that refuses the first note and takes the rest.
import fs from "node:fs";
import path from "node:path";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { build } from "esbuild";
import { createFormHandler, type InboxNote, type SubmitAnswer }
  from "@payroll/marketing-site-forms";
import { world } from "../../site-forms/tests/kit";
import { marketingTemplateExport, marketingTemplateRender,
  type SiteData } from "../src/index";

export const TEMPLATE = "freight-quote";

export const formData = (): SiteData => ({ form: {
  id: "enquiry", client: "client-acme",
  business: { en: "Test Client LLC", ar: "شركة العميل التجريبي" },
  languages: ["en", "ar"], action: "/api/enquiry", phone: "optional",
  message: "optional", destination: "inbox",
  inbox: { to: "hello@test-client.example" },
} });

const PACKAGE = path.resolve(import.meta.dirname, "..");

/** The React export of the template, bundled into one page. */
export async function reactPage(lang: "en" | "ar"): Promise<string> {
  const dir = fs.mkdtempSync(path.join(PACKAGE, "tests", "tmp-"));
  try {
    for (const f of marketingTemplateExport(TEMPLATE,
      { settings: { lang }, site: formData() }, "react")) {
      fs.writeFileSync(path.join(dir, f.path), f.bytes ?? f.text);
    }
    const r = await build({ bundle: true, write: false, outdir: dir,
      format: "iife", jsx: "automatic", nodePaths: [
        path.join(PACKAGE, "node_modules")],
      loader: { ".jpg": "dataurl" }, stdin: { resolveDir: dir,
        loader: "tsx", contents: `import { createRoot } from
"react-dom/client"; import T from "./Template";
createRoot(document.getElementById("root")!).render(<T />);` } });
    const out = (end: string) => r.outputFiles.find((f) =>
      f.path.endsWith(end))?.text ?? "";
    return `<!doctype html><html><head><meta charset="utf-8"><meta `
      + `name="viewport" content="width=device-width,initial-scale=1">`
      + `<style>${out(".css")}</style></head><body><div id="root"></div>`
      + `<script>${out(".js").replace(/<\/script/g, "<\\/script")}`
      + `</script></body></html>`;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

export async function enquiryServer() {
  const w = await world();
  const notes: InboxNote[] = [];
  const posts: Record<string, string>[] = [];
  const answers: SubmitAnswer[] = [];
  let tries = 0;
  const handler = createFormHandler(formData().form, { cap: w.crm.cap,
    clock: { localDate: () => w.doors.clock.localDate(),
      now: async () => ({ ok: true as const,
        instant: new Date().toISOString() }) },
    inbox: { deliver: async (_c, _client, note) => {
      if (++tries === 1) return { ok: false, code: "down", message: "" };
      notes.push(note);
      return { ok: true, ref: `n-${notes.length}` };
    } } });
  const pages = new Map<string, string>();
  const srv = createServer(async (q, s) => {
    if (q.method === "POST") {
      let body = ""; for await (const c of q) body += c;
      const post = Object.fromEntries(new URLSearchParams(body));
      posts.push(post);
      const a = await handler.submit(post);
      answers.push(a);
      s.writeHead(a.ok ? 200 : 422, { "content-type": "application/json" });
      return s.end(JSON.stringify(a));
    }
    s.setHeader("content-type", "text/html; charset=utf-8");
    s.end(pages.get(q.url ?? "") ?? "");
  });
  await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
  const base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
  return { base, pages, posts, notes, answers,
    reset: () => { tries = 0; },
    close: () => new Promise((ok) => srv.close(ok)) };
}

export const htmlPage = (lang: "en" | "ar"): string =>
  marketingTemplateRender(TEMPLATE,
    { settings: { lang }, site: formData() }).html;
