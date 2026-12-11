import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { launch } from "./browser";
import { noWebGL, reducedMotion } from "./forms";
import { runOne, runThrottled } from "./run";
import { serve, type Served } from "./server";
import { sheet } from "./sheet";
import { slopRun, type SlopReport } from "./slop";
import { widthSweep, type WidthRun } from "./widths";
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
  const b = await launch(o.chromium, o.chromiumArgs);
  try {
    const want = o.viewports ?? ["desktop", "phone"];
    const runs = [], throttled = [];
    const base2 = { out: o.out, param: o.langParam ?? "lang",
      frames: o.frames ?? 5, video: o.video ?? true,
      ...(o.arPath ? { arPath: o.arPath } : {}) };
    const locales = o.locales ?? ["en", "ar"];
    for (const page of o.pages ?? ["/"]) {
      for (const v of VIEWPORTS.filter((x) => want.includes(x.name)))
        for (const l of locales)
          runs.push(await runOne(b, base, v, l, { ...base2, page }));
      if (o.throttle ?? true)
        for (const l of locales)
          throttled.push(await runThrottled(b, base, l,
            { ...base2, page }));
    }
    const slop: SlopReport[] = [], widths: WidthRun[] = [];
    if (o.slop ?? true)
      for (const page of o.pages ?? ["/"]) for (const l of locales) {
        slop.push(await slopRun(b, base, page, l, base2));
        widths.push(...await widthSweep(b, base, page, l, base2));
      }
    const forms = [await reducedMotion(b, base, o.out),
      await noWebGL(b, base, o.out)];
    const md = sheet(o.dir ?? (o.url as string), runs, forms, throttled,
      slop, widths);
    const pack: Pack = { source: o.dir ?? (o.url as string),
      when: new Date().toISOString(), runs, throttled, forms, sheet: md,
      slop, widths };
    await writeFile(join(o.out, "sheet.md"), md);
    await writeFile(join(o.out, "pack.json"),
      JSON.stringify({ ...pack, sheet: undefined }, null, 2));
    return pack;
  } finally {
    await b.close();
    await srv?.close();
  }
}
