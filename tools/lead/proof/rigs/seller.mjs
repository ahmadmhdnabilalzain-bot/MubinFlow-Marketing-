// The stand-in seller of the media run: the paid doors are real, the
// network is not. Every send is noted with its place in places.log.
import fs from 'node:fs';
import path from 'node:path';
import { fakeFal } from './paid-kill-fal.mjs';
import { placeNow } from './paid-place.mjs';
import { standInPng } from './social-pictures.mjs';

const json = (status, body) => ({ status,
  headers: { 'content-type': 'application/json' },
  body: new TextEncoder().encode(JSON.stringify(body)) });
const VOICE = { voice_id: 'v-en-1', name: 'Test Voice',
  labels: { gender: 'female' },
  verified_languages: [{ language: 'en' }] };

/** Ends the process once, at the named moment of a people picture. */
function cut(dir, moment) {
  if (process.env.KILL_MOMENT !== moment) return;
  if (!/:people:|:take:/.test(String(placeNow()))) return;
  const mark = path.join(dir, `cut-${moment}`);
  if (fs.existsSync(mark)) return;
  fs.writeFileSync(mark, String(placeNow()));
  process.exit(9);
}

function refused(r) {
  if (r.method !== 'POST') return null;
  if (process.env.FAIL === 'shot' && /happy-wan/.test(r.url)) {
    return json(422, { detail: 'content policy' });
  }
  if (process.env.FAIL === 'voice' && /text-to-speech/.test(r.url)) {
    return json(422, { detail: 'refused' });
  }
  return null;
}

/** Keeps the aspect asked, so the picture sent back has its shape. */
function ratios(dir, r) {
  const file = path.join(dir, 'ratios.json');
  const all = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  if (r.method === 'POST' && /queue\.fal/.test(r.url)) {
    const a = /"aspect_ratio":"(\d+):(\d+)"/.exec(String(
      Buffer.from(r.body ?? '')));
    const n = fs.readFileSync(path.join(dir, 'fal.log'), 'utf8')
      .split('\n').filter(Boolean).length;
    all[n] = a ? `${a[1]}x${a[2]}` : '1x1';
    fs.writeFileSync(file, JSON.stringify(all));
  }
  return all;
}

function media(r, got, all) {
  const made = process.env.PROOF_ASSETS;
  const png = /files\.fal\.media.*r-(\d+)\.png/.exec(r.url);
  if (png) {
    const f = path.join(made, `r-${all[png[1]] ?? '1x1'}.png`);
    const one = fs.existsSync(f) ? f : path.join(made, 'r-1x1.png');
    return { ...got, body: fs.readFileSync(one) };
  }
  if (/files\.fal\.media.*\.mp4/.test(r.url)) {
    return { ...got, body: fs.readFileSync(path.join(made, 's.mp4')) };
  }
  if (/api\.elevenlabs\.io/.test(r.url) && r.method === 'POST') {
    return { ...got, body: fs.readFileSync(path.join(made, 's.mp3')) };
  }
  return /files\.fal\.media.*\.png/.test(r.url)
    ? { ...got, body: standInPng(1080) } : got;
}

async function answered(dir, seller, r) {
  const no = refused(r);
  if (no) return no;
  if (r.method === 'POST') {
    fs.appendFileSync(path.join(dir, 'places.log'),
      `${placeNow()} ${new URL(r.url).pathname}\n`);
  }
  if (/api\.elevenlabs\.io/.test(r.url) && r.method !== 'POST') {
    return json(200, /subscription/.test(r.url)
      ? { tier: 'creator', voice_limit: 30 }
      : { voices: [VOICE], voice_id: 'v-en-1', name: 'Test Voice',
        has_more: false });
  }
  const got = await seller(r);
  const all = ratios(dir, r);
  if (r.method === 'POST') cut(dir, 'submit');
  return media(r, got, all);
}

export function standInFetch(dir) {
  const seller = fakeFal(path.join(dir, 'fal.log'));
  return async (url, o = {}) => {
    if (!/fal|elevenlabs|runpod/.test(String(url))) {
      throw new Error(`network closed: ${url}`);
    }
    if (/\/status$/.test(String(url))) cut(dir, 'status');
    const g = await answered(dir, seller, { url: String(url),
      method: o.method ?? 'GET', body: o.body });
    return new Response(g.body, { status: g.status, headers: g.headers });
  };
}
