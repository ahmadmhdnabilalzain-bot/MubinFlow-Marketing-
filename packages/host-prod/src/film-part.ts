// The film port of `site_check`: a built preview is packed by the
// workspace and filmed by the GPU studio. Absent (not configured)
// when the workspace is off or the studio has no endpoint or key;
// `site_check` then says so in a note.
import { fetchHttp, filmSite, type FilmAnswer, type FilmDeps }
  from "@payroll/marketing-media-gen";
import {
  marketingOk, marketingRefuse, type MarketingFilmPort,
} from "@payroll/marketing/marketing";
import path from "node:path";
import type { HostConfig } from "./config";
import { jobsRoot } from "./job-rows-step";
import { paidRendersRefused } from "./paid-renders";
import type { PartBook } from "./parts";
import type { Vault } from "./vault";
import type { WorkspacePart } from "./workspace-part";

export type FilmPartDeps = {
  config: HostConfig; vault: Vault; parts: PartBook;
  workspace: WorkspacePart | null; http?: FilmDeps["http"];
};

const answerOf = (r: FilmAnswer) => r.ok
  ? marketingOk({ video: r.video, frames: r.frames,
    renderer: r.renderer, gpu: r.gpu, seconds: r.seconds,
    ...(r.stored ? { stored: r.stored } : {}) })
  : marketingRefuse(r.code, r.message);

/** The held list the runner reads for this client's films. */
const rowOf = (client = "us", page: string) => ({ job: "site-film",
  dir: path.join(jobsRoot(process.env), "site-films", "clients", client),
  page: `${client}: ${page}` });

/** The film port, or undefined when it cannot run. */
export function filmPart(d: FilmPartDeps): MarketingFilmPort | undefined {
  const rp = d.config.vendors.media.runpod;
  const why = paidRendersRefused() ?? (!d.workspace
    ? "the site workspace is off"
    : !rp?.on || !rp.endpointId ? "the GPU studio has no endpoint"
      : !rp.keySecret || !d.vault.has(rp.keySecret)
        ? "the GPU studio key is not stored" : null);
  if (why || !d.workspace || !rp?.endpointId || !rp.keySecret) {
    d.parts.notConnected("film", `${why}: site_check makes no films`);
    return undefined;
  }
  const ws = d.workspace, endpointId = rp.endpointId;
  const keyName = rp.keySecret, http = d.http ?? fetchHttp;
  d.parts.on("film", "site_check films pages on the GPU studio");
  return {
    async pack(client, task, id) {
      const r = ws.pack(client, task, id);
      return r.ok ? marketingOk({ tgz: r.tgz })
        : marketingRefuse(r.code, r.message);
    },
    async film({ client, page, ...ask }) {
      const key = (await d.vault.open(keyName)) ?? undefined;
      return answerOf(await filmSite(ask, { endpointId, key, http,
        row: rowOf(client, page ?? ask.url ?? "a site preview") }));
    },
  };
}
