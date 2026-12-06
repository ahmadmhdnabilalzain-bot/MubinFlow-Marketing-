// The viewer that watches the whole film and hears it. One model
// call takes picture and sound together and answers all eight
// questions; watching and listening are one viewing.
import { MarketingFileRef, MarketingViewerReport } from "@payroll/contract";
import {
  marketingRefuse, type MarketingViewer,
} from "@payroll/marketing/marketing";
import { probe, sniff } from "./probe";
import { allNone, buildAnswers } from "./report";
import { sender, type AvConfig } from "./send";
import { describer } from "./study";
import { watchPrompt } from "./prompt";

/** The viewer over the whole film, with describe. */
export function createAvViewer(c: AvConfig): MarketingViewer & {
  describe: ReturnType<typeof describer>;
} {
  const s = sender(c);
  const seen = new Map<string, Promise<Out>>();
  type Out = Awaited<ReturnType<MarketingViewer["watch"]>>;

  async function once(client: string, file: string): Promise<Out> {
    const bad = await s.gates(client);
    if (bad) return bad;
    if (!MarketingFileRef.safeParse(file).success) {
      return marketingRefuse("invalid-input", "file not valid");
    }
    const f = await c.files.read(client, file);
    if (!f.ok) return marketingRefuse(f.code === "not-found"
      || f.code === "client-mismatch" ? f.code : "invalid-input", f.message);
    const mime = sniff(f.bytes);
    const p = mime ? await probe(f.bytes, c.ffprobe) : null;
    if (!mime || !p) return marketingRefuse("invalid-input",
      "the file could not be read as a film with a length");
    const r = await s.send(client, file, { kind: "bytes",
      bytes: f.bytes, mime }, p.lengthMs, watchPrompt(), "viewer-av");
    if ("ok" in r) return r;
    const answers = "failed" in r ? allNone(r.failed.slice(0, 280))
      : buildAnswers(r.text, r.lengthMs);
    const at = await c.clock.now();
    if (!at.ok) return marketingRefuse("not-connected", "no clock");
    const ok = MarketingViewerReport.safeParse({ file, model: s.model,
      answers, cost: "failed" in r ? 0 : r.costMicros,
      reportedAt: at.instant });
    return ok.success ? { ok: true, report: ok.data }
      : marketingRefuse("invalid-input", "report did not match its schema");
  }

  /** Watching and listening are one viewing: the second asks nothing
   * new and its report carries no cost, so a film is paid for once. */
  function view(client: string, file: string): Promise<Out> {
    const k = `${client}|${file}`;
    const have = seen.get(k);
    if (have) return have.then((o) => o.ok
      ? { ok: true as const, report: { ...o.report, cost: 0 } } : o);
    const p = once(client, file);
    seen.set(k, p);
    void p.then((o) => { if (!o.ok) seen.delete(k); });
    return p;
  }
  return { watch: view, listen: view, describe: describer(c, s) };
}
