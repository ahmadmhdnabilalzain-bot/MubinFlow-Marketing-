// The picture of one tile, row or step: the order's own screen where the
// block gives one, else one of the material pictures made for the page.
// Material is decoration (empty alt): it says nothing the words do not.
export const formAt = (p, i) => (p.forms?.length
  ? p.forms[i % p.forms.length] : null);

export const pic = (s, cls = 'bk-pic') => (s ? `<span class="${cls}">`
  + `<img src="${s.src}" width="${s.w}" height="${s.h}" alt="" `
  + 'loading="lazy"></span>\n' : '');
