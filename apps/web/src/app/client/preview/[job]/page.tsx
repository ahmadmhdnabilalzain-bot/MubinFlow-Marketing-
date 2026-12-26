// Where a client sees a watermarked concept preview (LEDGER 4kv): the
// viewer, with a link that expires in minutes. It plugs in from the
// client's order page once a website order's concept pictures exist:
// link to /client/preview/<job number> for each picture shown. The tile
// route beside it serves the pieces.
import { jobTalkShut } from "../../../../server/talk-shut";
import { jobHeld } from "../../../../server/made-work";
import { Finishing } from "../../../../components/client/finishing";
import { kit } from "../../../../server/host";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { withBase } from "../../../../lib/base-path";
import { isJob, signPreviewLink } from "../../../../lib/preview-link";
import { PreviewViewer }
  from "../../../../components/client/preview-viewer";
import { requireClientPerson } from "../../../../server/seat";
import { layoutOf } from "../../../../server/preview-tiles";
import {
  previewFolder, previewKey, readPreview,
} from "../../../../server/preview-files";

export default async function Preview({ params }:
  { params: Promise<{ job: string }> }) {
  const seat = await requireClientPerson();
  const { job } = await params;
  const key = previewKey();
  const folder = previewFolder();
  if (!isJob(job) || !key || !folder) notFound();
  const store = (await kit()).ports.store;
  if (await jobHeld(seat, store, seat.client, job)) notFound();
  if (await jobTalkShut(store, seat.client, job)) return <Finishing />;
  const bytes = await readPreview(folder, seat.client, job);
  if (!bytes) notFound();
  const t = await getTranslations("me.piece");
  const l = await layoutOf(bytes);
  return <div className="rise mx-auto max-w-3xl">
    <PreviewViewer label={t("title")} width={l.width} height={l.height}
      cols={l.cols} rows={l.rows} token={signPreviewLink(key, job,
        Date.now())}
      tileUrl={withBase(`/client/preview/${encodeURIComponent(job)}/tile`)} />
  </div>;
}
