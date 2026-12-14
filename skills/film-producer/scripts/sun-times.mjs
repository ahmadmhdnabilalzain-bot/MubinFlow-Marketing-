#!/usr/bin/env node
// Sun windows for a UAE shoot date, by the NOAA solar algorithm [S7303].
// Usage: sun-times.mjs YYYY-MM-DD [dubai|abu-dhabi|lat,lon]
import { fileURLToPath } from 'node:url';

const PLACES = { dubai: [25.2048, 55.2708], 'abu-dhabi': [24.4539, 54.3773] };
const TZ = 4; // UAE time, no daylight saving
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;

function julian(y, m, d) {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  const jdn = d + Math.floor((153 * mm + 2) / 5) + 365 * yy
    + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400)
    - 32045;
  return jdn - 0.5;
}

export function sunAt(y, m, d, minute, lat, lon) {
  const jd = julian(y, m, d) + (minute - TZ * 60) / 1440;
  const t = (jd - 2451545) / 36525;
  const l0 = (280.46646 + t * (36000.76983 + t * 0.0003032)) % 360;
  const mA = 357.52911 + t * (35999.05029 - 0.0001537 * t);
  const e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
  const c = Math.sin(rad(mA)) * (1.914602 - t * (0.004817 + 0.000014 * t))
    + Math.sin(rad(2 * mA)) * (0.019993 - 0.000101 * t)
    + Math.sin(rad(3 * mA)) * 0.000289;
  const app = l0 + c - 0.00569
    - 0.00478 * Math.sin(rad(125.04 - 1934.136 * t));
  const eps = 23 + (26 + (21.448 - t * (46.815 + t * (0.00059
    - t * 0.001813))) / 60) / 60
    + 0.00256 * Math.cos(rad(125.04 - 1934.136 * t));
  const decl = deg(Math.asin(Math.sin(rad(eps)) * Math.sin(rad(app))));
  const y2 = Math.tan(rad(eps / 2)) ** 2;
  const eqt = 4 * deg(y2 * Math.sin(2 * rad(l0))
    - 2 * e * Math.sin(rad(mA))
    + 4 * e * y2 * Math.sin(rad(mA)) * Math.cos(2 * rad(l0))
    - 0.5 * y2 * y2 * Math.sin(4 * rad(l0))
    - 1.25 * e * e * Math.sin(2 * rad(mA)));
  const tst = (minute + eqt + 4 * lon - 60 * TZ + 1440) % 1440;
  const ha = tst / 4 < 0 ? tst / 4 + 180 : tst / 4 - 180;
  const cosZ = Math.sin(rad(lat)) * Math.sin(rad(decl))
    + Math.cos(rad(lat)) * Math.cos(rad(decl)) * Math.cos(rad(ha));
  return 90 - deg(Math.acos(Math.min(1, Math.max(-1, cosZ))));
}

// First minute (morning=true) or last minute the sun crosses `elev`.
function cross(y, m, d, lat, lon, elev, morning) {
  const noon = 720;
  const range = morning ? [...Array(noon).keys()]
    : [...Array(noon).keys()].map((i) => 1439 - i);
  let prev = null;
  for (const min of range) {
    const up = sunAt(y, m, d, min, lat, lon) >= elev;
    if (prev !== null && up !== prev) return morning ? min : min + 1;
    prev = up;
  }
  return null;
}

const hm = (min) => (min === null ? 'none'
  : `${String(Math.floor(min / 60)).padStart(2, '0')}:`
    + String(min % 60).padStart(2, '0'));

export function sunTimes(dateStr, place = 'dubai') {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) throw new Error(`bad date "${dateStr}"`);
  const [lat, lon] = PLACES[place] ?? place.split(',').map(Number);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new Error(`unknown place "${place}"`);
  }
  const at = (elev, morning) => cross(y, m, d, lat, lon, elev, morning);
  const rise = at(-0.833, true);
  const set = at(-0.833, false);
  return {
    date: dateStr, place, civilDawn: hm(at(-6, true)), sunrise: hm(rise),
    goldenMorningEnds: hm(at(6, true)), goldenEveningStarts: hm(at(6, false)),
    sunset: hm(set), civilDusk: hm(at(-6, false)),
    daylightMinutes: set - rise,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [date, place] = process.argv.slice(2);
  if (!date) {
    console.error('usage: sun-times.mjs YYYY-MM-DD [dubai|abu-dhabi|lat,lon]');
    process.exit(2);
  }
  console.log(JSON.stringify(sunTimes(date, place), null, 2));
}
