// Edit hand-off (blender-ecosystem plan, item 2): the edit written as
// OpenTimelineIO (.otio, Apache-2.0) so a human editor can open it in
// an editor that reads OTIO. The timeline is the package's own
// (packages/edit/src/otio.ts writes the structure); this file adds
// what an editor looks for: the beats as markers, the music as an
// audio track, and the crop paths in metadata. One file for the
// master edit and one for each crop. Run under tsx.
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const edit = (f) => new URL(`../../packages/edit/src/${f}`,
  import.meta.url).href;
const rt = (value, rate) => ({ OTIO_SCHEMA: 'RationalTime.1', rate, value });
const range = (s, d, rate) => ({ OTIO_SCHEMA: 'TimeRange.1',
  start_time: rt(s, rate), duration: rt(d, rate) });

/** Width, height, rate and seconds of a film, read by ffprobe. */
export async function filmInfo(file) {
  const { stdout } = await run('ffprobe', ['-v', 'error', '-select_streams',
    'v:0', '-show_entries', 'stream=width,height,r_frame_rate:format='
    + 'duration', '-of', 'json', file]);
  const j = JSON.parse(stdout);
  const [a, b] = j.streams[0].r_frame_rate.split('/').map(Number);
  return { width: j.streams[0].width, height: j.streams[0].height,
    fps: Math.round(a / b), seconds: Number(j.format.duration) };
}

/** packages/edit's writer names its clips Clip.2 but gives them the
 * one `media_reference` of Clip.1; the OpenTimelineIO library refuses
 * that mix. A clip is written as Clip.1 here, which every OTIO reader
 * takes, so the file opens. */
const asClip1 = (n) => {
  if (Array.isArray(n)) return n.forEach(asClip1);
  if (!n || typeof n !== 'object') return;
  if (n.OTIO_SCHEMA === 'Clip.2') n.OTIO_SCHEMA = 'Clip.1';
  Object.values(n).forEach(asClip1);
};

const marker = (name, at, color, fps) => ({ OTIO_SCHEMA: 'Marker.2', name,
  color, marked_range: range(Math.round(at * fps), 0, fps),
  metadata: {} });

/** One .otio document: `film` cut at `cuts` (seconds), with the beat
 * and cut-offer markers, the bed as an audio track and `meta` kept
 * under `mubinflow.handoff`. */
export async function otioFor({ film, info, cuts = [], beats, bed, meta,
  title }) {
  const { toOtio } = await import(edit('otio.ts'));
  const { timelineSchema } = await import(edit('timeline.ts'));
  const edges = [0, ...[...cuts].sort((a, b) => a - b), info.seconds];
  const items = edges.slice(0, -1).map((s, i) => ({ id: `cut-${i + 1}`,
    source: 'master', in: s, out: edges[i + 1] }))
    .filter((c) => c.out - c.in >= 0.1);
  const t = timelineSchema.parse({ title, canvas: { width: info.width,
    height: info.height, fps: info.fps }, sources: [{ id: 'master',
    path: path.basename(film) }], tracks: [{ id: 'v1', kind: 'video',
    items }] });
  const doc = toOtio(t);
  const fps = info.fps;
  const track = doc.tracks.children[0];
  track.markers = [
    ...(beats?.beats ?? []).map((b) => marker('beat', b, 'GREEN', fps)),
    ...(beats?.offered ?? []).map((b) => marker('cut offer', b, 'YELLOW',
      fps))];
  if (bed) doc.tracks.children.push({ OTIO_SCHEMA: 'Track.1', name: 'A1',
    kind: 'Audio', metadata: {}, children: [{ OTIO_SCHEMA: 'Clip.1',
      name: bed.name, source_range: range(0, Math.round(info.seconds
        * fps), fps), media_reference: { OTIO_SCHEMA:
        'ExternalReference.1', target_url: bed.file, metadata: {} },
      effects: [], metadata: {} }] });
  doc.metadata.mubinflow.handoff = meta;
  asClip1(doc);
  return doc;
}

/** The hand-off step of an order: one .otio of the master edit and
 * one for each crop made. { files, record } or { error }. */
export async function handoffFiles({ film, id, dir, reframe, beats }) {
  try {
    const info = await filmInfo(film);
    const cuts = (beats?.snapped ?? []).map((s) => s.at)
      .filter((c) => c > 0.1 && c < info.seconds - 0.1);
    const bed = beats ? { name: beats.bed, file: `${beats.bed}.mp3` }
      : undefined;
    const files = [`${id}-master.otio`];
    const write = (name, doc) => fs.writeFileSync(path.join(dir, name),
      JSON.stringify(doc, null, 1));
    write(files[0], await otioFor({ film, info, cuts, beats, bed,
      title: `${id} master`, meta: { crops: reframe?.crops?.map((c) => ({
        ratio: c.ratio, file: c.file, crop: c.crop, path: c.path })) ?? [],
      note: 'the master edit; crop paths are keyframes every half second '
        + '(x, y of the crop corner in master pixels)' } }));
    for (const c of reframe?.crops ?? []) {
      const f = path.join(dir, c.file);
      const ci = await filmInfo(f);
      files.push(`${id}-${c.ratio.replace(':', 'x')}.otio`);
      write(files.at(-1), await otioFor({ film: f, info: ci, cuts, beats,
        bed, title: `${id} ${c.ratio}`, meta: { ratio: c.ratio,
          cropOfMaster: c.crop } }));
    }
    return { files, record: { format: 'OpenTimelineIO (Apache-2.0)',
      files, cuts, markers: (beats?.beats?.length ?? 0)
        + (beats?.offered?.length ?? 0) } };
  } catch (e) { return { error: String(e.message).slice(0, 400) }; }
}
