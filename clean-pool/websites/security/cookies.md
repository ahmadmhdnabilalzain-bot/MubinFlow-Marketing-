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
let loaded = false;
function load() {
  if (loaded) return;
  loaded = true;
  const s = document.createElement('script'); s.src = TAG;
  document.head.append(s);
}
function answer(yes) {
  localStorage.setItem('measure', yes ? 'yes' : 'no');
  if (yes) load();
  else if (loaded) location.reload(); // a loaded tag cannot be unloaded
}
if (localStorage.getItem('measure') === 'yes') load();
document.getElementById('yes').onclick = () => answer(true);
document.getElementById('no').onclick = () => answer(false);
```
The two buttons are `yes` and `no`; put a link that shows them again on
every page. Seen: nothing after reject, one request after two presses of
accept, and no new one after withdrawing. Removing the tag's own cookies on
withdrawal, their end dates, and the exact origins of Google Analytics: not
in the pool yet; take them from the maker's help page and check the console.
The policy must
list the tag's origin in `script-src` and `connect-src`.
