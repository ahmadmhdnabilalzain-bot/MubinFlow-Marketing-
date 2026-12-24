# Cookies and consent

A site that sets none and measures nothing needs no banner. Prefer that.
- Needed for what the visitor asked (cart, sign-in): set, and say so in the
  privacy page.
- Measuring and advertising: nothing loads until a yes. No tracker tag in the
  HTML. "Accept all" and "Reject all" are equal buttons; a way to change the
  answer stays on every page; the page is not blocked while asking (B32).
- Use our part: `packages/site-runtime/src/consent` (vanilla-cookieconsent,
  MIT). Do not add a second one.
- Cookies we set: `Secure; SameSite=Lax; Path=/`, `HttpOnly` when script has
  no use for them, and an end date.

The rule in its smallest form, as run here:
```js
const TAG = 'https://measure.example/tag.js';
function load() {
  const s = document.createElement('script'); s.src = TAG;
  document.head.append(s);
}
if (localStorage.getItem('measure') === 'yes') load();
document.getElementById('yes').onclick = () => {
  localStorage.setItem('measure', 'yes'); load();
};
```
Seen: no request for the tag before the press, one after. The policy must
list the tag's origin in `script-src` and `connect-src`.
