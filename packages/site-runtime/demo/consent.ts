// Wires the consent banner on the consent demo page.
import { consent } from "../src/index";

declare global {
  interface Window { __cs: Record<string, unknown> }
}
const store = consent.createStore();
consent.gateScripts(store);
consent.syncConsentMode(store);
const ui = await consent.mountConsent({ store });
document.getElementById("prefs")!.addEventListener("click",
  () => ui.showPreferences());
window.__cs = { store, ready: true };
