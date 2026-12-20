# Starting the mobile app on the SDK

The mobile app (React Native with Expo) talks to the client API only
through `@payroll/marketing-client-sdk` (`packages/client-sdk`). The
SDK needs nothing but `fetch`, so it runs in Expo, a browser and Node.
The API is served at `/marketing/api/v1` (`docs/api/client-v1.json`).

## Set up

```ts
import * as SecureStore from "expo-secure-store";
import { createClient, secureStoreAdapter } from
  "@payroll/marketing-client-sdk";

export const api = createClient({
  baseUrl: "https://mubinflow.ae/marketing/api/v1",
  language: "en", // "ar" for Arabic: sent as Accept-Language
  deviceName: "Sara's iPhone", // shown in "my devices"
  store: secureStoreAdapter(SecureStore),
});
```

`secureStoreAdapter` keeps the tokens in the iOS Keychain or Android
Keystore through Expo SecureStore. Keep them nowhere else: not in
AsyncStorage, not in state that is logged. Without `store`, tokens
live in memory only (fine for tests and Node).

When the person changes language, build the client again with the new
`language` (the tokens stay in the store, so they stay signed in).

## Every call is a Result

No SDK function throws. Each gives `{ ok: true, value }` or
`{ ok: false, error }`, and `error.kind` says what to do:

| kind | status | what the screen does |
| --- | --- | --- |
| `unauthenticated` | 401 | go to sign-in (tokens already cleared) |
| `forbidden` | 403 | "this app is for a client's people" |
| `not-found` | 404 | the thing is gone: go back |
| `conflict` | 409 | the service refused: show `error.message` |
| `rate-limited` | 429 | wait `error.retryAfterSeconds` (may be null) |
| `bad-request` | 400 | fix the input |
| `unavailable` | 503 | sign-in is down: try later |
| `network` | none | offline or timed out: offer retry |
| `server`, `unexpected` | 5xx, other | "something went wrong" |

```ts
const r = await api.orders();
if (!r.ok) return showError(r.error); // switch on r.error.kind
render(r.value.orders);
```

Tokens are never in a result. A 401 on a signed-in call is handled
inside the SDK first (see "Tokens"); you only see `unauthenticated`
when the person really has to sign in again.

## Sign-in screens

Sign-in is by e-mailed one-time code only. There is no phone or SMS
sign-in (LEDGER 4qw): the phone number is a profile field.

1. **E-mail screen.** `api.requestCode(email)`. On `ok`, go to step 2.
   On `rate-limited`, show the wait. Always say "if the address is
   known, a code is on its way".
2. **Code screen.** The person types the 6 to 8 digit code.
   `api.verifyCode(email, code)`. On `ok` the tokens are stored and
   the SDK gives `{ device, accessExpiresAt }`. On `unauthenticated`
   the code is wrong or spent: offer "send a new code" (step 1).
   On `forbidden`, the address belongs to the agency's own team, which
   uses another app.
3. **Home.** `api.home()`, then `api.me()` and `api.orders()`.

On launch, call `await api.isSignedIn()` and choose the first screen:
tokens present go to Home, none go to the e-mail screen.

Listen for the end of a sign-in anywhere in the app:

```ts
const off = api.onAuthChange((e) => {
  if (e === "signed-out") navigation.reset({ routes: [{ name: "SignIn" }] });
});
```

`signed-out` fires when the refresh token is refused, is too old, or
`signOut()` runs. It does not fire for a network failure: the tokens
stay and the next call tries again.

## Tokens

- The access token lasts 15 minutes; the refresh token 30 days and
  works **once**.
- The SDK renews the access token itself: a little before it ends,
  and again if a call comes back 401. Calls made while a renewal is
  running wait for it (single-flight), so the one-use refresh token is
  never sent twice.
- A refresh token used a second time ends the device on the server
  (it looks copied). So never copy tokens out of the store, never run
  two copies of the client over the same store in two processes, and
  do not call the refresh route by hand. `api.refresh()` exists for
  tests; ordinary code never needs it.
- **Sign out:** `api.signOut()` ends this device on the server and
  forgets the tokens, even when the server cannot be reached.
- **My devices:** `api.devices()` lists them (`current: true` marks
  this one); `api.endDevice(id)` signs another out.

## The data screens

| Screen | SDK function |
| --- | --- |
| Home numbers | `home()` |
| Profile | `me()` |
| Orders, order detail | `orders()`, `order(id)` |
| Questions only I can answer | `questions()`, `answer({ field: text })` |
| Figures against targets | `reports(30 or 90)` |
| Connected accounts | `accounts()` |
| Chat with the agency | `messages()`, `say(text)`, `confirmBrief(text)` |
| Notes | `notes()` |

Answers are typed from the API's own schemas (`Me`, `Orders`,
`Reports` and the rest are exported as types).

## Push notifications (upcoming)

`POST /devices/push` is being built by another worker. It is not in
the route table yet, so the SDK has no function for it. When it lands
in `packages/client-api`, run `pnpm gen` in `packages/client-sdk`,
add the function (the drift test fails until you do) and use it like
this once the person has signed in and allowed notifications:

```ts
// upcoming: names and shape follow the route when it exists
const token = (await Notifications.getExpoPushTokenAsync()).data;
await api.registerPush({ token, platform: "ios" });
```

Register after every sign-in (the token can change) and send nothing
before the person has allowed notifications.

## Keeping the SDK true to the API

`packages/client-sdk/src/routes.gen.ts` is made from the API's route
table by `pnpm gen`. A test fails when the file and the table
disagree, when a route has no SDK function, or when an SDK function
has no route. Run the package tests (`pnpm test`) after the API
changes.
