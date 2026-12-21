// The cases of tools/social-genfilm-finish.test.mjs, run under tsx: the
// real finish doors (the edit package's colour match and loudness
// normaliser, ffmpeg) on real lavfi shots of different grade and level,
// with the film's fal doors faked. Prints one JSON line.
import fs from 'node:fs';
import path from 'node:path';
import { made } from './genfilm-finish-run.mjs';
import { probeOf } from './genfilm-proof-doors.mjs';
import { LOUD, MATCH_WITHIN } from './social-genfilm-finish.mjs';

const out = {};
const a = await made(false);
out.error = a.r.error;
out.grade = a.r.finish?.grade;
out.loudness = a.r.finish?.loudness;
out.within = MATCH_WITHIN;
out.target = LOUD;
out.files = fs.readdirSync(a.dir).sort();
out.probe = probeOf(path.join(a.dir, 'p1.mp4'));
const b = await made(true);
out.score = b.r.finish?.score;
out.spend = b.r.spendUsd;
out.scoreError = b.r.error;
console.log(JSON.stringify(out));
