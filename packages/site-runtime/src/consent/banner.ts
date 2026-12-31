// The banner and the preference panel, on vanilla-cookieconsent (MIT).
// The library only draws and handles the dialogs; the answer is copied
// into our own store, which tags and the server-side conversions read.
// "Accept all" and "Reject all" are equal buttons. Keyboard: focus goes
// to the notice when it opens and may leave it again (focus.ts); the
// choices panel holds it; Enter and Space act, Escape closes the panel.
import * as CC from "vanilla-cookieconsent";
import { noticeFocus } from "./focus";
import { decide, langOf, type Category } from "./state";
import { TEXTS, type Lang, type Texts } from "./texts";
import type { Store } from "./store";

const OPTIONAL: Exclude<Category, "necessary">[] =
  ["analytics", "marketing", "preferences"];

function translation(t: Texts) {
  const sections = [
    { title: t.rows.necessary.title,
      description: t.rows.necessary.description,
      linkedCategory: "necessary" },
    ...OPTIONAL.map((c) => ({ title: t.rows[c].title,
      description: t.rows[c].description, linkedCategory: c })),
  ];
  return {
    consentModal: { title: t.title, description: t.description,
      acceptAllBtn: t.acceptAll, acceptNecessaryBtn: t.rejectAll,
      showPreferencesBtn: t.manage },
    preferencesModal: { title: t.prefsTitle, acceptAllBtn: t.accept,
      acceptNecessaryBtn: t.rejectAll, savePreferencesBtn: t.save,
      closeIconLabel: t.close, sections },
  };
}

export interface ConsentUi {
  showPreferences(): void;
  dispose(): void;
}

export interface ConsentOptions { lang?: Lang; store: Store }

/** Shows the banner until the visitor chooses; a stored choice is not
 * asked again. Returns `showPreferences` for a footer link. */
export async function mountConsent(o: ConsentOptions): Promise<ConsentUi> {
  const lang: Lang = o.lang ?? langOf(document.documentElement.lang);
  const sync = () => {
    const pick: Partial<Record<Category, boolean>> = {};
    for (const c of OPTIONAL) pick[c] = CC.acceptedCategory(c);
    o.store.set(decide(pick));
  };
  // listening before the library draws, so no first focus is missed
  const focus = noticeFocus();
  await CC.run({
    revision: 1,
    autoClearCookies: true,
    hideFromBots: false,
    categories: { necessary: { enabled: true, readOnly: true },
      analytics: {}, marketing: {}, preferences: {} },
    guiOptions: {
      consentModal: { layout: "box inline", position: "bottom center",
        equalWeightButtons: true, flipButtons: false },
      preferencesModal: { layout: "box", equalWeightButtons: true,
        flipButtons: false },
    },
    language: { default: lang, rtl: "ar",
      translations: { en: translation(TEXTS.en),
        ar: translation(TEXTS.ar) } },
    onFirstConsent: sync, onConsent: sync, onChange: sync,
    onModalShow: ({ modalName }) => {
      if (modalName === "consentModal") focus.arrive();
    },
    onModalHide: ({ modalName }) => {
      if (modalName === "consentModal") focus.restore();
    },
  });
  // A choice withdrawn in our store is withdrawn in the library's own
  // record too, or the next page would read the old answer back.
  const off = o.store.subscribe((s) => {
    if (!s.decided) CC.acceptCategory([]);
  });
  return {
    showPreferences: () => CC.showPreferences(),
    dispose: () => { off(); focus.dispose(); CC.reset(); },
  };
}
