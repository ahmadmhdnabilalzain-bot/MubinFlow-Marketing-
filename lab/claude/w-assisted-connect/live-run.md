# Live run: assisted sign-in at the hosting step (LEDGER 4np, 4kg)

Run on 2026-12-17. **Not against a real provider.** The real tool ran:
the vault (`marketingKeepLogin`), the runner and the plan taken from
the GoDaddy and Cloudflare guides, the real Playwright browser, the
page rules, the live check (scripted: the domain answers) and the
deletion of the login. The provider's pages are a LOCAL MOCK built
from the guides' masked screens (`packages/domain-connect/tests/
mock-provider.ts`): same labels and order, same path shapes. No real
account was signed in to. The mock proves our runner, not the
provider's real pages; the allowed-page lists and labels are to be
confirmed in a first supervised run by a person.

Command, from `packages/domain-connect`:

`node --import tsx ../../lab/claude/w-assisted-connect/live-run.ts <out>`

Output: `live-run.txt` (the run's own words), and the masked pictures
the runner logged for each action, in `godaddy/` and `cloudflare/`.
Picture `007.png` of each is taken with the Name and value boxes
filled in: every field is a grey block, so no typed text is shown.

The login was `baker@example.test` with a made-up password; the clock
is the test kit's scripted one, so the expiry shows 24 hours after it.

```

## godaddy (local mock)
login kept until 2026-12-17T10:00:00.000Z (24 hours), grant method assisted-login
steps logged: 15; records added: 2; live check passed: true
mock now lists: [{"type":"A","name":"@","value":"192.0.2.10"},{"type":"CNAME","name":"www","value":"site.host.test"}]
pages the browser asked for: / /control/portfolio /control/portfolio/client-site.ae /control/dns/client-site.ae /control/dns/client-site.ae /control/dns/client-site.ae /control/dns/client-site.ae
picture taken with the form filled (007.png): masked pixels 9126
password or username in the report or tickets: false
login after the live check passed: no-login
advice to the client: change-password

## cloudflare (local mock)
login kept until 2026-12-17T10:00:00.000Z (24 hours), grant method assisted-login
steps logged: 17; records added: 2; live check passed: true
mock now lists: [{"type":"A","name":"@","value":"192.0.2.10"},{"type":"CNAME","name":"www","value":"site.host.test"}]
pages the browser asked for: /login /0123456789abcdef0123456789abcdef/ /0123456789abcdef0123456789abcdef/client-site.ae /0123456789abcdef0123456789abcdef/client-site.ae/dns /0123456789abcdef0123456789abcdef/client-site.ae/dns /0123456789abcdef0123456789abcdef/client-site.ae/dns /0123456789abcdef0123456789abcdef/client-site.ae/dns
picture taken with the form filled (007.png): masked pixels 9292
password or username in the report or tickets: false
login after the live check passed: no-login
advice to the client: change-password
```
