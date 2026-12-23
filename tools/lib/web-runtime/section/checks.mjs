// What the assembler checks for the section blocks before it builds:
// each refusal is a sentence the model can act on.
import { childCount } from '../fx/scroll-check.mjs';
import { altFaults } from '../fx/checks.mjs';
import { claimFaults } from './claims.mjs';

const srcsOf = (inner) => [...inner.matchAll(
  /<img\b[^>]*\ssrc\s*=\s*("([^"]*)"|'([^']*)')/gi)]
  .map((m) => (m[2] ?? m[3]).replace(/^\//, ''));
const count = (inner, re) => [...inner.matchAll(re)].length;
const DAY = /^(sun|mon|tue|wed|thu|fri|sat)$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$|^24:00$/;
const CONTACT = new RegExp('href\\s*=\\s*["\'](tel:|mailto:|'
  + 'https://wa\\.me/|https://maps\\.|https://(www\\.)?google\\.com/maps)',
'gi');

function children(id, inner, min) {
  const n = childCount(inner);
  return n >= min ? [] : [`${id}: the mount must hold at least ${min} `
    + `child elements (${n} found)`];
}

function compare(id, inner, files) {
  const srcs = srcsOf(inner);
  if (srcs.length !== 2) {
    return [`${id}: the mount holds two <img>, before then after `
      + `(${srcs.length} found)`];
  }
  return [...altFaults(id, inner), ...srcs.filter((s) => !files.includes(s))
    .map((s) => `${id}: the picture "${s}" is not a file of this order`)];
}

function hours(id, inner) {
  const rows = [...inner.matchAll(/<[a-z]+\b[^>]*\sdata-day\s*=[^>]*>/gi)]
    .map((m) => m[0]);
  const of = (tag, name) => new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)`)
    .exec(tag)?.[1];
  const bad = rows.filter((r) => !DAY.test(of(r, 'data-day') ?? '')
    || !/\sdata-closed\b(?!-)/.test(r) && !(TIME.test(of(r, 'data-open')
      ?? '') && TIME.test(of(r, 'data-close') ?? '')));
  const words = /data-state/.test(inner)
    && /data-open-word=/.test(inner) && /data-closed-word=/.test(inner);
  return [...(rows.length ? [] : [`${id}: the mount holds one element a `
    + 'day with data-day (sun to sat), data-open and data-close as HH:MM, '
    + 'or data-closed']),
  ...(bad.length ? [`${id}: ${bad.length} day(s) with no usable day or `
    + 'time (HH:MM, or data-closed)'] : []),
  ...(words ? [] : [`${id}: an element with data-state, data-open-word `
    + 'and data-closed-word says whether it is open'])];
}

const CHECKS = {
  'bento-grid': (i) => children('bento-grid', i, 3),
  'card-rail': (i) => children('card-rail', i, 2),
  'compare-slider': (i, files) => compare('compare-slider', i, files),
  'stat-count': (i) => (count(i, /\sdata-count\b/g) ? [] : ['stat-count: '
    + 'mark each number\'s element with data-count']),
  'open-hours': (i) => hours('open-hours', i),
  'contact-bar': (i) => {
    const n = count(i, CONTACT);
    return n >= 1 && n <= 3 ? [] : ['contact-bar: the mount holds one to '
      + `three call, mail, WhatsApp or map links (${n} found)`];
  },
};

export const sectionFaults = (d, inner, files, onFile) => [
  ...(CHECKS[d.id]?.(inner, files) ?? []),
  ...claimFaults(d, inner, files, onFile)];
