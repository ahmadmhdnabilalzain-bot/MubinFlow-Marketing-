// Rules for check-zernio-plan.mjs. Limits from docs.zernio.com,
// read 2026-12-13 (see ../sources.md).
export const CAPTION = {
  instagram: 2200, facebook: 63206, tiktok: 2200, linkedin: 3000,
  threads: 500, twitter: 280, googlebusiness: 1500, pinterest: 800,
  snapchat: 160,
};
const IMAGE_MB = {
  instagram: 8, facebook: 4, threads: 8, pinterest: 32,
  googlebusiness: 5, tiktok: 20, linkedin: 8, snapchat: 20,
};
// facebook 14400 s is Zernio's feed figure, unverified; a Reel by
// the API is 3 to 90 s.
const VIDEO_SEC = {
  instagram: 900, threads: 300, tiktok: 600, facebook: 14400,
  snapchat: 60,
};

export const flag = (setting, severity, reason, fix, id) =>
  ({ setting, severity, reason, fix, post: id });

export const hasZone = (s) => /(Z|[+-]\d\d:?\d\d)$/.test(s || '');

export function timeFlags(plan) {
  const out = [];
  for (const p of plan.posts || []) {
    for (const e of p.platforms) {
      const at = e.scheduledFor || p.scheduledFor;
      const zone = e.timezone || p.timezone;
      if (!at || hasZone(at) || zone === 'Asia/Dubai') continue;
      out.push(flag('timezone', 'error',
        `Time ${at} has no offset and zone ${zone || 'UTC (default)'}.`,
        'Send timezone "Asia/Dubai" or an offset of +04:00.', p.id));
    }
  }
  return out;
}

export function captionFlags(plan) {
  const out = [];
  for (const p of plan.posts || []) {
    for (const e of p.platforms) {
      const text = e.customContent ?? p.content ?? '';
      const max = CAPTION[e.platform];
      if (max && text.length > max) {
        out.push(flag('caption', 'error',
          `${e.platform} caption is ${text.length}; the limit is ${max}.`,
          'Add a shorter customContent for this entry.', p.id));
      }
    }
  }
  return out;
}

export function keyFlags(plan) {
  const seen = new Set();
  const out = [];
  for (const p of plan.posts || []) {
    if (!p.idempotencyKey) {
      out.push(flag('idempotency', 'error', 'No Idempotency-Key.',
        'Derive a key from client, platform, piece and slot.', p.id));
    } else if (seen.has(p.idempotencyKey)) {
      out.push(flag('idempotency', 'error',
        `Key ${p.idempotencyKey} is used twice.`,
        'One key per logical post; a reuse returns the first post.',
        p.id));
    } else seen.add(p.idempotencyKey);
  }
  return out;
}

function oneMedia(p, e, m) {
  const out = [];
  const mb = IMAGE_MB[e.platform];
  if (m.type === 'image' && mb && m.sizeMB > mb) {
    out.push(flag('media', 'error',
      `${e.platform} image is ${m.sizeMB} MB; the limit is ${mb}.`,
      'Compress or resize before upload.', p.id));
  }
  const sec = VIDEO_SEC[e.platform];
  if (m.type === 'video' && sec && m.durationSec > sec) {
    out.push(flag('media', 'error',
      `${e.platform} video is ${m.durationSec}s; the limit is ${sec}s.`,
      'Cut the video or drop this platform.', p.id));
  }
  if (e.platform === 'googlebusiness' && m.type === 'video') {
    out.push(flag('media', 'error', 'Google Business takes no video.',
      'Use one image.', p.id));
  }
  return out;
}

export function mediaFlags(plan) {
  const out = [];
  for (const p of plan.posts || []) {
    for (const m of p.media || []) {
      for (const e of p.platforms) out.push(...oneMedia(p, e, m));
    }
  }
  return out;
}
