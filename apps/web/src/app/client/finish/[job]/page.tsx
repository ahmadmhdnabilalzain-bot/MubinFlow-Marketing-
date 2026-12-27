import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getLocale } from "next-intl/server";
import Link from "next/link";
import {
  FINISH_CONTROLS, finishAdjust, finishExport, finishValues,
  ownPictures, pictureOf, readPicture, type OrderStore,
} from "@payroll/marketing-finish-editor";
import {
  marketingExportAt, marketingJpeg,
} from "@payroll/marketing-image-effects";
import { Refusal } from "../../../../components/refusal";
import { appLine } from "../../../../lib/app-lines";
import { idParam } from "../../../../lib/params";
import { kit } from "../../../../server/host";
import { postWaits } from "../../../../server/talk-shut";
import { handOut } from "../../../../server/release-ref";
import { requireClientPerson } from "../../../../server/seat";

const SIZES = [1080, 1440];
const uri = (b: Uint8Array) => "data:image/jpeg;base64,"
  + Buffer.from(b).toString("base64");

/** The client's own store, asked for their own records only. */
async function storeOf(): Promise<OrderStore> {
  const k = await kit();
  return {
    hasJob: async (c, j) => (await k.ports.store.get(c, "job", j)).ok,
    postMedia: async (c) => {
      const l = await k.ports.store.list(c, "post");
      if (!l.ok) return [];
      // an unpaid order's pictures are not on the list at all (5dw)
      const held = await Promise.all(l.records.map((r) =>
        postWaits(k.ports.store, c, r.record)));
      return l.records.filter((_, i) => !held[i])
        .map((r) => r.record.media);
    } };
}

/** Runs `use` in a working folder that is removed afterwards, so the
 * client's pictures are not left on the server's disk. */
async function scratch<T>(use: (dir: string) => Promise<T>): Promise<T> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "finish-"));
  try { return await use(dir); }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

async function sourceOf(client: string, ref: string) {
  // the client gets here what a download would give: marked until
  // approved and paid
  const k = await kit();
  const h = await handOut("client", client, ref);
  const g = h === "clean" ? await k.ports.files.read(client, ref)
    : h ? { ok: true as const, bytes: h.bytes } : undefined;
  if (!g?.ok) throw new Error("the picture could not be read");
  return scratch(async (dir) => {
    const file = path.join(dir,
      "source." + (h && h !== "clean" ? h.type.split("/")[1]
        : ref.split(".").pop() ?? "png"));
    fs.writeFileSync(file, g.bytes);
    return readPicture(file, 2048);
  });
}

export async function generateMetadata() {
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  return { title: appLine("app-finish", "title", lang) };
}

/** The finishing page of a client's own order: pick a picture, set
 * the controls, see it, export it at two sizes. No look, no pack. */
/** The Arabic line of this page (English until its group is gated). */
const A = (k: string) => appLine("app-finish", k, "ar");

export default async function Finish({ params, searchParams }: {
  params: Promise<{ job: string }>;
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const job = idParam((await params).job);
  const q = await searchParams;
  const ar = (await getLocale()) === "ar";
  const store = await storeOf();
  const all = await ownPictures(store, seat.client, job);
  if (!all.ok) return <Refusal code={all.code} message={all.message} />;
  const chosen = q.ref ? await pictureOf(store, seat.client, job, q.ref)
    : null;
  if (chosen && !chosen.ok) {
    return <Refusal code={chosen.code} message={chosen.message} />;
  }
  const values = finishValues(q);
  const pic = chosen?.ok ? chosen.pictures[0]! : null;
  let preview = ""; let dims = { width: 720, height: 720 };
  let links: { size: string; href: string }[] = [];
  if (pic) {
    const src = await sourceOf(seat.client, pic.ref);
    const shown = marketingExportAt(finishAdjust(src, values), 720);
    dims = { width: shown.width, height: shown.height };
    preview = uri(marketingJpeg(shown, 88));
    if (q.export === "1") {
      links = await scratch(async (out) => {
        const r = await finishExport({ picture: src, values, brand: [],
          sizes: SIZES, out, name: "finished" });
        return r.files.map((f) => ({ size: `${f.width}x${f.height}`,
          href: uri(fs.readFileSync(f.file)) }));
      });
    }
  }
  return <div className="rise mx-auto grid max-w-2xl gap-4"
    dir={ar ? "rtl" : "ltr"}>
    <h1 className="text-xl font-semibold">{ar ? A("title")
      : "Finish your pictures"}</h1>
    <ul className="flex flex-wrap gap-2">{all.pictures.map((p, i) =>
      <li key={p.ref}><Link className={"inline-flex min-h-11 min-w-11 "
        + "items-center justify-center underline"}
        href={`?ref=${encodeURIComponent(p.ref)}`}>{i + 1}</Link></li>)}
    </ul>
    {pic ? <form method="get" className="grid gap-3">
      <input type="hidden" name="ref" value={pic.ref} />
      {FINISH_CONTROLS.map((c) => <label key={c.key} className="grid">
        <span>{ar ? c.ar : c.en}</span>
        <input type="range" name={c.key} min={c.min} max={c.max}
          step={c.step}
          defaultValue={values[c.key as keyof typeof values] as number} />
      </label>)}
      <label><input type="checkbox" name="autoLevel" value="1"
        defaultChecked={values.autoLevel} />
      {ar ? A("auto") : " Auto level"}</label>
      <button className="min-h-11 rounded border px-4" type="submit">
        {ar ? A("show") : "Show"}</button>
      <button className="min-h-11 rounded border px-4" type="submit"
        name="export" value="1">{ar ? A("export")
          : "Export at two sizes"}</button>
    </form> : null}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {preview ? <img src={preview}
      alt={appLine("app-finish", "title", ar ? "ar" : "en")}
      width={dims.width} height={dims.height}
      className="h-auto w-full rounded" /> : null}
    {links.map((l) => <a key={l.size} href={l.href} download={
      `finished-${l.size}.jpg`} className="underline">{l.size}</a>)}
  </div>;
}
