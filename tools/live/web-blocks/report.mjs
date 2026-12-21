// Turns the rows of the live run into the verification file.
import { wrap } from '../../lib/web-blocks-gen.mjs';

const pad = (s, n) => String(s).padEnd(n).slice(0, n);

const LIMITS = [
  'ktx2-model loads a plain made model: the KTX2 transcoder path is '
  + 'proven in cm-b-ktx2, not here.',
  'msdf-text draws from a made atlas and a one-glyph-per-letter shaper: '
  + 'the real font path is proven in cm-b-msdf, not here.',
  'audio-bed draws its toggle; sound starts only on a visitor gesture, '
  + 'so none is played here.',
  'loader-intro shows its strip while made files load slowly; the strip '
  + 'is gone when the files are in, so the text seen mid-load is the '
  + 'evidence.',
  'particle-form uses a word shaped on the server by vector-kit (the '
  + 'page receives the points); the word is the default one.',
  'video-fx-clip bakes 20 frames of a made 2 s clip; its size is the '
  + 'MP4, not gzip of a script.',
  'mockup-screen-clip checks the plan only (device, pose, seconds); the '
  + 'rendered clip is proven in cap-mockup-screen.',
  'Sizes are measured with three.js, hls.js and react left out (the page '
  + 'loads them once) and no other block bundled with it.',
  'Frames are counted as animation frames in which a draw call ran, in '
  + 'software GL; a real GPU is faster, so these are not frame times.',
  'Blocks that are DOM or video only (alpha-loop, hls-film, keys-scroll, '
  + 'loader-intro, scene-events) show no draws; they are checked by what '
  + 'they put in the page.',
];

function verdict(r) {
  const why = [];
  if (r.d.kind === 'mount') {
    if (!r.normal?.mounted) why.push('did not mount');
    if (r.normal?.errors.length) why.push('console error');
    if (r.normal?.mounted && r.normal.stats.draws === 0
      && r.normal.stats.kids === 0 && r.normal.stats.text === 0) {
      why.push('nothing painted');
    }
    if (r.size !== null && r.size > r.d.budget.gzipBytes) {
      why.push('over budget');
    }
    if (r.reduced && !r.reduced.mounted) why.push('reduced did not mount');
    if (r.reduced?.errors.length) why.push('reduced console error');
  } else if (r.bake?.error) why.push('bake failed');
  else if (r.bake && r.bake.bytes > r.d.budget.gzipBytes) {
    why.push('over budget');
  }
  return why;
}

const frames = (x) => (x?.stats ? `${x.stats.frames}/${x.stats.late}` : '-');

export function report(rows, env) {
  const out = [
    'w-reach-web-catalogue (R1): live proof of the web block catalogue',
    `run ${new Date().toISOString()}, ${env.os}`,
    'Real code: every descriptor listed by a package, mounted with its',
    'default props on one test page in headless Chromium (software GL),',
    'once normally and once with prefers-reduced-motion. Markup and bake',
    'blocks run in Node. No model step, no fal call: spend USD 0.',
    'Fixtures are made files (models, poster, clips, an HLS film).', '',
    'Columns: frames = rAF frames that drew / drew in the last second;',
    'gzip = own runtime (engines left out) or output bytes; red = frames',
    'in the last second under reduced motion (0 means it holds still).', '',
    `${pad('block', 20)} ${pad('kind', 6)} ${pad('draws', 6)} `
      + `${pad('frames', 8)} ${pad('red', 5)} ${pad('gzip/budget', 13)} `
      + 'result',
  ];
  const bad = [];
  for (const r of rows) {
    const why = verdict(r);
    if (why.length) bad.push({ id: r.d.id, why });
    const size = r.size ?? r.bake?.bytes;
    out.push(`${pad(r.d.id, 20)} ${pad(r.d.kind, 6)} `
      + `${pad(r.normal?.stats?.draws ?? '-', 6)} `
      + `${pad(frames(r.normal), 8)} `
      + `${pad(r.reduced?.stats ? r.reduced.stats.late : '-', 5)} `
      + `${pad(`${size ?? '-'}/${r.d.budget.gzipBytes}`, 13)} `
      + (why.length ? 'FAIL' : 'ok'));
  }
  const ok = rows.length - bad.length;
  out.push('', `${ok} of ${rows.length} blocks passed; ${bad.length} failed.`);
  if (bad.length) {
    out.push('', 'Failures, named:');
    for (const b of bad) {
      out.push(...wrap(`- ${b.id}: ${b.why.join(', ')}`, 76)
        .map((l, i) => (i ? `  ${l}` : l)));
    }
  }
  out.push('', 'Limits of this proof (what each run stood in for):');
  for (const t of LIMITS) {
    out.push(...wrap(`- ${t}`, 76).map((l, i) => (i ? `  ${l}` : l)));
  }
  out.push('', 'Detail per block:');
  for (const r of rows) {
    out.push('', `${r.d.id} (${r.d.package})`);
    const n = r.normal, d = r.reduced;
    const line = (label, t) => out.push(...wrap(`${label}: ${t}`, 74)
      .map((l, i) => (i ? `    ${l}` : `  ${l}`)));
    if (n) {
      line('normal', `${n.mounted ? 'mounted' : 'NOT mounted'}; ${n.note}`);
      if (n.stats) line('painted', `draws ${n.stats.draws}, frames ${
        n.stats.frames}, canvases ${n.stats.canvases}, media ${
        n.stats.media}, text ${n.stats.text} chars`);
      for (const e of n.errors) line('console', e);
    }
    if (d) {
      line('reduced', `${d.mounted ? 'mounted' : 'NOT mounted'}; ${d.note}`);
      if (d.stats) line('reduced painted', `draws ${d.stats.draws}, last `
        + `second ${d.stats.late} frames`);
      for (const e of d.errors) line('reduced console', e);
    }
    if (r.size !== null && r.size !== undefined) {
      line('size', `${r.size} bytes gzip of ${r.d.budget.gzipBytes}`);
    }
    if (r.sizeError) line('size', `not measured: ${r.sizeError}`);
    if (r.bake) line('bake', `${r.bake.error ?? r.bake.note}; ${
      r.bake.bytes} bytes`);
  }
  return `${out.join('\n')}\n`;
}
