import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { launch } from "./browser";
import { noWebGL, reducedMotion } from "./forms";
import { runOne } from "./run";
import { serve, type Served } from "./server";
import { sheet } from "./sheet";
import { VIEWPORTS, type JudgeOptions, type Pack } from "./types";

const LOCAL_URL = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/;

/** Look at a local build as a visitor does; write the judgement pack. */
export async function judge(o: JudgeOptions): Promise<Pack> {
  if (!o.dir && !o.url) throw new Error("give a build folder or a URL");
  if (o.url && !LOCAL_URL.test(o.url))
    throw new Error("only a local address is allowed");
  await mkdir(o.out, { recursive: true });
  const srv: Served | null = o.dir ? await serve(o.dir) : null;
  const base = srv?.url ?? (o.url as string);
  const b = await launch(o.chromium);
  try {
    const want = o.viewports ?? ["desktop", "phone"];
    const runs = [];
    for (const v of VIEWPORTS.filter((x) => want.includes(x.name)))
      for (const l of o.locales ?? ["en", "ar"])
        runs.push(await runOne(b, base, v, l, { out: o.out,
          param: o.langParam ?? "lang", frames: o.frames ?? 5,
          video: o.video ?? true }));
    const forms = [await reducedMotion(b, base, o.out),
      await noWebGL(b, base, o.out)];
    const md = sheet(o.dir ?? (o.url as string), runs, forms);
    const pack: Pack = { source: o.dir ?? (o.url as string),
      when: new Date().toISOString(), runs, forms, sheet: md };
    await writeFile(join(o.out, "sheet.md"), md);
    await writeFile(join(o.out, "pack.json"),
      JSON.stringify({ ...pack, sheet: undefined }, null, 2));
    return pack;
  } finally {
    await b.close();
    await srv?.close();
  }
}
