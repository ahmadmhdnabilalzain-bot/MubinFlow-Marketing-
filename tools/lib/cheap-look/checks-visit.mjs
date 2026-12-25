// The measured B lines of the final list (5cq).
const TURN = new RegExp('(rotate|turn) your (phone|device|screen)|'
  + 'best viewed (on|at|in)|(use|open (this )?on) a (desktop|larger screen|'
  + 'computer)|أدر (هاتفك|جهازك)', 'i');

export const B61 = (p) => (TURN.test(p.text) ? [p.text.match(TURN)[0]] : []);
export const B62 = (p) => p.pale.map((t) => `pale or hidden: "${t}"`);
export const B63 = (p) => (p.nextAtEnd ? []
  : ['the last screen has no action and no next page']);
export const B64 = (p) => p.maps;
export const B65 = (p) => [
  ...p.deadNumbers.map((n) => `${n} cannot be pressed`),
  ...p.pictured.map((a) => `set as a picture: ${a}`)];
export const B66 = (p) => p.flags;
