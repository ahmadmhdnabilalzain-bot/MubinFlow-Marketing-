// The picture of one tile, row or step, when it has one (shots.mjs): the
// client's own, or the one made for its words. Its alternative is empty:
// the words beside it say what the tile says.
export const picAt = (p, i) => p.pics?.[i] ?? null;

export const pic = (s, cls = 'bk-pic') => (s ? `<span class="${cls}">`
  + `<img src="${s.src}" width="${s.w}" height="${s.h}" alt="" `
  + 'loading="lazy"></span>\n' : '');
