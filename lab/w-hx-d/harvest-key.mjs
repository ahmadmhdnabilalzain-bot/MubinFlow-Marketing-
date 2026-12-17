// One URL -> its family and slug (shared by the passes).
export const keyOf = (url) => {
  const p = new URL(url).pathname.split('/').filter(Boolean);
  return { family: p[0] || 'home', slug: p.slice(1).join('-') || 'index' };
};
